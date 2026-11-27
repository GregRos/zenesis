import { ZsFunction, ZsGenericFunction, ZsTypeVar, ZsTypeKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "@testing"

const variable = ZsTypeVar.create("T").extends(z.string())
const inner = ZsFunction.create(variable.arg).returns(variable.arg)
const generic = ZsGenericFunction.create([variable], inner)

it("creates a generic function with its variables and inner function", () => {
    expect(generic).toBeInstanceOf(ZsGenericFunction)
    expect(generic).toMatchObject({
        def: {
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
})

it("parses inside native Zod objects", () => {
    const schema = z.object({ identity: generic })
    const parsed = schema.parse({ identity: (value: string) => value })
    expect(parsed.identity("hello")).toBe("hello")
    expect(schema.safeParse({ identity: 1 })).toMatchObject({ success: false })
})

declare.it("infers the inner function", expect => {
    expect(zs_type_of(generic)).to_equal(type<(value: string) => string>)
})
