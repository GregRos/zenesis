import { ZsFunction, ZsTypeKind, ZsGenericFunction, ZsMethod, ZsTypeAlias, ZsTypeVar } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of, zs_member_shape_of, owner } from "@testing"

const text = z.string()
const count = z.number()
const fn = ZsFunction.create(text).returns(count)

it("creates a function with argument and return schemas", () => {
    expect(fn).toBeInstanceOf(ZsFunction)
    expect(fn.def).toMatchObject({
        zsType: ZsTypeKind.ZsFunction,
        args: { def: { items: [text], rest: null } },
        returns: count
    })
    expect(ZsFunction.create().returns(z.unknown()).def).toMatchObject({
        args: { def: { items: [], rest: null } },
        returns: expect.any(z.ZodUnknown)
    })
})

it("replaces arguments, rest, and returns without mutating the original", () => {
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
        run: (label: string, ...values: number[]) => label.length + values.length > 0
    })
    expect(parsed.run("", 1)).toBe(true)
    expect(parsed.run("")).toBe(false)
    expect(() => Reflect.apply(parsed.run, undefined, ["x", false])).toThrow()
    expect(schema.safeParse({ run: null })).toMatchObject({ success: false })
})

declare.it("infers argument, rest, and return types through each builder step", expect => {
    expect(zs_type_of(fn)).to_equal(type<(value: string) => number>)
    const changedArgs = fn.args(count, text.optional())
    expect(zs_type_of(changedArgs)).to_equal(type<(value: number, label?: string) => number>)
    const changedRest = changedArgs.rest(z.boolean())
    expect(zs_type_of(changedRest)).to_equal(
        type<(value: number, label?: string, ...flags: boolean[]) => number>
    )
    const changedReturn = changedRest.returns(z.literal("done"))
    expect(zs_type_of(changedReturn)).to_equal(
        type<(value: number, label?: string, ...flags: boolean[]) => "done">
    )
    expect(zs_type_of(changedReturn.rest(null).args())).to_equal(type<() => "done">)
})

declare.it("infers completed schemas after every function builder step", expect => {
    const empty = ZsFunction.create()
    const emptySchema = empty.returns(z.unknown())
    expect(zs_type_of(emptySchema)).to_equal(type<() => unknown>)

    const withArgs = empty.args(z.string(), z.number().optional())
    const argsSchema = withArgs.returns(z.unknown())
    expect(zs_type_of(argsSchema)).to_equal(
        type<(text: string, count?: number | undefined) => unknown>
    )

    declare.it("decodes function return transformations using their output type", expect => {
        const created = ZsFunction.create(z.string())
        const returningText = created.returns(z.string())
        expect(zs_type_of(returningText)).to_equal(type<(text: string) => string>)

        const transformed = z.string().transform(value => value.length)
        const returningLength = returningText.returns(transformed)
        expect(zs_type_of(returningLength)).to_equal(type<(text: string) => number>)
    })

    const withRest = withArgs.rest(z.boolean())
    const restSchema = withRest.returns(z.unknown())
    expect(zs_type_of(restSchema)).to_equal(
        type<(text: string, count?: number | undefined, ...flags: boolean[]) => unknown>
    )

    const withReturn = withRest.returns(z.literal("done"))
    expect(zs_type_of(withReturn)).to_equal(
        type<(text: string, count?: number | undefined, ...flags: boolean[]) => "done">
    )

    const replacedArgs = withReturn.args(z.number())
    expect(zs_type_of(replacedArgs)).to_equal(type<(count: number, ...flags: boolean[]) => "done">)

    const replacedRest = replacedArgs.rest(z.string())
    expect(zs_type_of(replacedRest)).to_equal(type<(count: number, ...labels: string[]) => "done">)

    const replacedReturn = replacedRest.returns(z.number())
    expect(zs_type_of(replacedReturn)).to_equal(
        type<(count: number, ...labels: string[]) => number>
    )

    expect(zs_type_of(withReturn)).to_equal(
        type<(text: string, count?: number | undefined, ...flags: boolean[]) => "done">
    )
})

declare.it("infers functions with arguments supplied at creation", expect => {
    const created = ZsFunction.create(z.string(), z.boolean())
    const initialSchema = created.returns(z.unknown())
    expect(zs_type_of(initialSchema)).to_equal(type<(text: string, flag: boolean) => unknown>)

    const completed = created.returns(z.number())
    expect(zs_type_of(completed)).to_equal(type<(text: string, flag: boolean) => number>)

    const noArgs = completed.args()
    expect(zs_type_of(noArgs)).to_equal(type<() => number>)
})

declare.it("preserves decoded generic function and overload signatures", expect => {
    const created = ZsFunction.create(z.string())
    const initialSchema = created.returns(z.unknown())
    expect(zs_type_of(initialSchema)).to_equal(type<(text: string) => unknown>)

    const completed = created.returns(z.number())
    expect(zs_type_of(completed)).to_equal(type<(text: string) => number>)

    const variable = ZsTypeVar.create("T")
    const generic = ZsGenericFunction.create([variable], completed)
    expect(zs_type_of(generic)).to_equal(type<(text: string) => number>)

    const scope = owner()
    const single = ZsMethod.create([completed], scope).Declare("run")
    expect(zs_member_shape_of(single)).to_equal(type<{ run: (text: string) => number }>)

    const otherCreated = ZsFunction.create(z.number())
    const otherInitialSchema = otherCreated.returns(z.unknown())
    expect(zs_type_of(otherInitialSchema)).to_equal(type<(count: number) => unknown>)

    const otherCompleted = otherCreated.returns(z.string())
    expect(zs_type_of(otherCompleted)).to_equal(type<(count: number) => string>)

    const multiple = ZsMethod.create([completed, otherCompleted], scope).Declare("run")
    expect(zs_member_shape_of(multiple)).to_equal(
        type<{
            run: ((text: string) => number) & ((count: number) => string)
        }>
    )
})

declare.it("has the ZsFunction zsType", expect => {
    const fn = ZsFunction.create().returns(z.number())
    expect(type<typeof fn.def.zsType>).to_equal(type<ZsTypeKind.ZsFunction>)
})

declare.it("infers arguments from Zenesis schemas by their output", expect => {
    const alias = ZsTypeAlias.create(() => z.string(), owner()).Declare("Text")
    expect(zs_type_of(ZsFunction.create(alias).returns(z.number()))).to_equal(
        type<(text: string) => number>
    )
})
