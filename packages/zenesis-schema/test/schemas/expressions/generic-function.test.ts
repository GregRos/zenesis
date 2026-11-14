import { ZsFunction, ZsGenericFunction, ZsTypeKind, ZsTypeVar } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../d-helpers.js"

const variable = ZsTypeVar.create("T").extends(z.string())
const inner = ZsFunction.create(variable.arg).returns(variable.arg)
const generic = ZsGenericFunction.create([variable], inner)

it("creates a generic function with its variables and inner function", () => {
    expect(generic).toBeInstanceOf(ZsGenericFunction)
    expect(generic).toMatchObject({
        actsLike: inner,
        def: {
            type: "custom",
            zsType: ZsTypeKind.ZsGenericFunction,
            vars: [variable],
            innerType: inner
        }
    })
})

it("validates arguments and returns through the constrained inner function", () => {
    const parsed = generic.parse((value: string) => value.toUpperCase())
    expect(parsed("hello")).toBe("HELLO")
    expect(() => Reflect.apply(parsed, undefined, [1])).toThrow()
    expect(() => generic.parse(() => 1)("hello")).toThrow()
    expect(generic.safeParse(null)).toMatchObject({ success: false })
})

it("works inside native Zod objects", () => {
    const schema = z.object({ identity: generic })
    const parsed = schema.parse({ identity: (value: string) => value })
    expect(parsed.identity("hello")).toBe("hello")
    expect(schema.safeParse({ identity: 1 })).toMatchObject({ success: false })
})

declare.it("infers the inner function and native embedding", expect => {
    expect(zs_type_of(generic)).to_equal(type<(value: string) => string>)
    expect(zs_type_of(z.object({ identity: generic }))).to_equal(
        type<{ identity: (value: string) => string }>
    )
})
