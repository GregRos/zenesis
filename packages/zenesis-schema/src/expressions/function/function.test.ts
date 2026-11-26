import { ZsFunction, ZsTypeKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../../test/d-helpers.js"

const text = z.string()
const count = z.number()
const fn = ZsFunction.create(text).returns(count)

it("creates a function with argument and return schemas", () => {
    expect(fn).toBeInstanceOf(ZsFunction)
    expect(fn.def).toMatchObject({
        type: "custom",
        zsType: ZsTypeKind.ZsFunction,
        args: { def: { items: [text], rest: null } },
        returns: count
    })
    expect(ZsFunction.create().returns(z.unknown()).def).toMatchObject({
        args: { def: { items: [], rest: null } },
        returns: expect.any(z.ZodUnknown)
    })
})

it("replaces arguments, rest, and returns without changing the source", () => {
    const changed = fn.args(count).rest(text).returns(z.boolean())
    expect(changed.def).toMatchObject({
        args: { def: { items: [count], rest: text } },
        returns: expect.any(z.ZodBoolean)
    })
    expect(changed.rest(null).args().def.args.def).toMatchObject({
        items: [],
        rest: null
    })
    expect(fn.def).toMatchObject({
        args: { def: { items: [text], rest: null } },
        returns: count
    })
})

it("preserves the argument schema when replacing the return schema", () => {
    const original = ZsFunction.create(z.string()).returns(z.unknown())
    const changed = original.returns(z.number())

    expect(changed).toBeInstanceOf(ZsFunction)
    expect(changed.def.args).toBe(original.def.args)
    expect(changed.def.returns).toBeInstanceOf(z.ZodNumber)
    expect(original.def.returns).toBeInstanceOf(z.ZodUnknown)
})

it("validates the function, its arguments, and its result", () => {
    const parsed = fn.parse((value: string) => value.length)
    expect(parsed("hello")).toBe(5)
    expect(() => Reflect.apply(parsed, undefined, [1])).toThrow()
    expect(() => fn.parse(() => "wrong")("hello")).toThrow()
    expect(fn.safeParse(1)).toMatchObject({ success: false })
})

it("parses rest parameters and functions inside native Zod objects", () => {
    const schema = z.object({
        run: ZsFunction.create(text).rest(count).returns(z.boolean())
    })
    const parsed = schema.parse({
        run: (label: string, ...values: number[]) =>
            label.length + values.length > 0
    })
    expect(parsed.run("", 1)).toBe(true)
    expect(parsed.run("")).toBe(false)
    expect(() => Reflect.apply(parsed.run, undefined, ["x", false])).toThrow()
    expect(schema.safeParse({ run: null })).toMatchObject({ success: false })
})

declare.it("infers creation, transformations, and native embedding", expect => {
    expect(zs_type_of(fn)).to_equal(type<(value: string) => number>)
    const changedArgs = fn.args(count, text.optional())
    expect(zs_type_of(changedArgs)).to_equal(
        type<(value: number, label?: string) => number>
    )
    const changedRest = changedArgs.rest(z.boolean())
    expect(zs_type_of(changedRest)).to_equal(
        type<(value: number, label?: string, ...flags: boolean[]) => number>
    )
    const changedReturn = changedRest.returns(z.literal("done"))
    expect(zs_type_of(changedReturn)).to_equal(
        type<(value: number, label?: string, ...flags: boolean[]) => "done">
    )
    expect(zs_type_of(changedReturn.rest(null).args())).to_equal(
        type<() => "done">
    )
    expect(zs_type_of(z.object({ run: fn }))).to_equal(
        type<{ run: (value: string) => number }>
    )
})
