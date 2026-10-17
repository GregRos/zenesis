import { ZsEnum, ZsTypeAlias, ZsTypeVar, ZsDeclProperty } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { ZsMemberDef, ZsMemberKind, ZsMemberNodeTable } from "@lib"
import { ZsFunction, ZsDeclMethod, ZsDeclCallSignatures } from "@lib"
import { getOwnShape } from "@lib/declarations/classlike/class-body"

declare.it("requires member discriminators on member definitions", expect => {
    type MemberDef = ZsMemberNodeTable[keyof ZsMemberNodeTable]["def"]
    expect(type<MemberDef extends ZsMemberDef ? true : false>).to_equal(
        type<true>
    )
    expect(type<Extract<"memberName", keyof MemberDef>>).to_equal(type<never>)

    const property = ZsDeclProperty.create("name", z.string())
    expect(type<typeof property.def.member>).to_equal(
        type<ZsMemberKind.ZsProperty>
    )
    const variable = ZsTypeVar.create("T")
    expect(type<typeof variable.def.member>).to_equal(
        type<ZsMemberKind.ZsTypeVar>
    )
    expect(
        type<typeof variable.def extends ZsMemberDef ? true : false>
    ).to_equal(type<true>)
})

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
    const property = ZsDeclProperty.create(
        "value",
        z.object({ id: z.number() })
    )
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

declare.it("preserves method signatures and optional shape entries", expect => {
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const overloads = ZsDeclCallSignatures.create(() => [fn])
    const method = ZsDeclMethod.create("run", overloads)
    expect(type<typeof method.def.member>).to_equal(type<ZsMemberKind.ZsMethod>)
    expect(type<typeof method.def.optional>).to_equal(type<false>)
    expect(type<typeof method.name>).to_equal(type<"run">)
    const value = method.valueType
    expect(type<z.infer<typeof value>>).to_equal(type<(arg: string) => number>)

    const optional = method.optional().access("private")
    const optionalValue = optional.valueType
    expect(type<z.infer<typeof optionalValue>>).to_equal(
        type<((arg: string) => number) | undefined>
    )

    const maybe = ZsDeclMethod.create("maybe", overloads).optional()
    const property = ZsDeclProperty.create("callback", fn)
    type Shape = getOwnShape<typeof method | typeof maybe | typeof property>
    expect(type<z.infer<z.ZodObject<Shape>>>).to_equal(
        type<{
            run: (arg: string) => number
            maybe?: ((arg: string) => number) | undefined
            callback: (arg: string) => number
        }>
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

declare.it(
    "constrains defaults using schema input rather than output",
    expect => {
        const variable = ZsTypeVar.create("T")
        const constrained = variable.extends(z.string())
        expect(type<typeof constrained.def.default>).to_equal(type<null>)
        const parsedLength = z.string().transform(value => value.length)
        const defaulted = constrained.default(parsedLength)
        const defaultSchema = defaulted.def.default
        expect(type<z.input<typeof defaultSchema>>).to_equal(type<string>)
        expect(type<z.infer<typeof defaultSchema>>).to_equal(type<number>)

        const alias = ZsTypeAlias.create("Default", () => z.literal("text"))
        const aliasDefault = constrained.default(alias)
        const aliasSchema = aliasDefault.def.default
        expect(type<z.infer<typeof aliasSchema>>).to_equal(type<"text">)

        // @ts-expect-error A number input does not satisfy the string constraint.
        constrained.default(z.number())
    }
)
