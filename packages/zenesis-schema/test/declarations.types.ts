import { ZsEnum, ZsTypeAlias, ZsTypeVar, ZsProperty } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"

declare.it(
    "decodes aliases without losing literals or optional fields",
    expect => {
        const alias = ZsTypeAlias.create("Profile", () =>
            z.object({ name: z.string(), age: z.number().optional() })
        )
        expect(type<z.infer<typeof alias>>).to_equal(
            type<{ name: string; age?: number | undefined }>
        )

        const literal = ZsTypeAlias.create("Status", () => z.literal("ready"))
        expect(type<z.infer<typeof literal>>).to_equal(type<"ready">)
    }
)

declare.it("decodes string and numeric enum declarations", expect => {
    const strings = ZsEnum.create("Color", {
        Red: "red",
        Blue: "blue"
    } as const)
    expect(type<z.infer<typeof strings>>).to_equal(type<"red" | "blue">)

    const numbers = ZsEnum.create("Direction", { Up: 0, Down: 1 } as const)
    expect(type<z.infer<typeof numbers>>).to_equal(type<0 | 1>)
})

declare.it("preserves property types through each modifier", expect => {
    const property = ZsProperty.create("value", z.object({ id: z.number() }))
    const initialType = property.valueType
    expect(type<z.infer<typeof initialType>>).to_equal(type<{ id: number }>)

    const optional = property.optional()
    const optionalType = optional.valueType
    expect(type<z.infer<typeof optionalType>>).to_equal(
        type<{ id: number } | undefined>
    )

    const protectedProperty = optional.access("protected")
    const protectedType = protectedProperty.valueType
    expect(type<z.infer<typeof protectedType>>).to_equal(
        type<{ id: number } | undefined>
    )

    const readonlyProperty = protectedProperty.readonly()
    const readonlyType = readonlyProperty.valueType
    expect(type<z.infer<typeof readonlyType>>).to_equal(
        type<{ readonly id: number } | undefined>
    )
})

declare.it("decodes type arguments after each variable modifier", expect => {
    const variable = ZsTypeVar.create("T")
    const initialArg = variable.arg
    expect(type<z.infer<typeof initialArg>>).to_equal(type<unknown>)

    const constrained = variable.extends(z.string())
    const constrainedArg = constrained.arg
    expect(type<z.infer<typeof constrainedArg>>).to_equal(type<string>)

    const defaulted = constrained.default(z.literal("fallback"))
    const defaultedArg = defaulted.arg
    expect(type<z.infer<typeof defaultedArg>>).to_equal(type<string>)

    const constant = defaulted.const(true)
    const constantArg = constant.arg
    expect(type<z.infer<typeof constantArg>>).to_equal(type<string>)

    const covariant = constant.variance("out")
    const covariantArg = covariant.arg
    expect(type<z.infer<typeof covariantArg>>).to_equal(type<string>)
})
