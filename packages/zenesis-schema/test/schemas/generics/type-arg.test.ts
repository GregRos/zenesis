import { ZsTypeArg, ZsTypeKind, ZsTypeVar } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../d-helpers.js"

const constraint = z.string().min(2)
const variable = ZsTypeVar.create("T").extends(constraint)
const arg = ZsTypeArg.create(variable)

it("creates an argument linked to a type variable", () => {
    expect(arg).toBeInstanceOf(ZsTypeArg)
    expect(arg).toMatchObject({
        name: "T",
        declaration: variable,
        actsLike: constraint,
        def: {
            type: "custom",
            zsType: ZsTypeKind.ZsTypeArg,
            var: variable
        }
    })
})

it("validates using the linked constraint rather than the default", () => {
    const defaulted = variable.default(z.literal("fallback")).arg
    expect(defaulted.parse("hello")).toBe("hello")
    expect(defaulted.safeParse("x")).toMatchObject({ success: false })
    expect(defaulted.safeParse(1)).toMatchObject({ success: false })
})

it("validates constrained arguments inside native Zod objects", () => {
    const schema = z.object({ value: arg })
    expect(schema.parse({ value: "hello" })).toEqual({ value: "hello" })
    expect(schema.safeParse({ value: 1 })).toMatchObject({ success: false })
})

declare.it(
    "reflects unconstrained, constrained, and literal variables",
    expect => {
        expect(zs_type_of(ZsTypeArg.create(ZsTypeVar.create("U")))).to_equal(
            type<unknown>
        )
        expect(zs_type_of(arg)).to_equal(type<string>)
        const literal = ZsTypeArg.create(
            ZsTypeVar.create("L").extends(z.literal("ready"))
        )
        expect(zs_type_of(literal)).to_equal(type<"ready">)
        expect(zs_type_of(z.object({ value: arg }))).to_equal(
            type<{ value: string }>
        )
    }
)
