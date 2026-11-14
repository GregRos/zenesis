import {
    ModuleScopedFactory,
    ZsFile,
    ZsEnum,
    ZsTypeAlias,
    ZsTypeVar,
    ZsDeclProperty
} from "@lib"
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { ZsMemberDef, ZsMemberKind, ZsMemberNodeTable } from "@lib"
import { ZsFunction, ZsDeclMethod, ZsDeclCallSignatures } from "@lib"
import { getOwnShape } from "@lib/declarations/classlike/class-body"
import { zs_member_shape_of, zs_type_of } from "./d-helpers.js"

declare.it(
    "exposes only yielded declarations through module exports",
    expect => {
        const file = ZsFile.create("models", function* () {
            this.TypeAlias("Local", z.number())
            yield this.TypeAlias("Public", z.string())
        })
        expect(type<keyof typeof file.proxy>).to_equal(type<"Public">)
        expect(zs_type_of(file.body.pull("Public"))).to_equal(type<string>)
        expect(zs_type_of(file.proxy.Public)).to_equal(type<string>)
    }
)

declare.it("requires member discriminators on member definitions", expect => {
    type MemberDef = ZsMemberNodeTable[keyof ZsMemberNodeTable]["def"]
    expect(type<MemberDef extends ZsMemberDef ? true : false>).to_equal(
        type<true>
    )
    expect(type<Extract<"memberName", keyof MemberDef>>).to_equal(type<never>)

    const property = ZsDeclProperty.create("name", z.string())
    expect(type_of(property.def.zsType)).to_equal(type<ZsMemberKind.Property>)
    const variable = ZsTypeVar.create("T")
    expect(type_of(variable.def.zsType)).to_equal(type<ZsMemberKind.TypeVar>)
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
        expect(zs_type_of(alias)).to_equal(type<{ name: string; age?: number }>)

        const literal = ZsTypeAlias.create("Status", () => z.literal("ready"))
        expect(zs_type_of(literal)).to_equal(type<"ready">)
    }
)

declare.it("decodes string and numeric enum declarations", expect => {
    const strings = ZsEnum.create("Color", {
        Red: "red",
        Blue: "blue"
    } as const)
    expect(zs_type_of(strings)).to_equal(type<"red" | "blue">)

    const numbers = ZsEnum.create("Direction", { Up: 0, Down: 1 } as const)
    expect(zs_type_of(numbers)).to_equal(type<0 | 1>)
})

declare.it("preserves property types through each modifier", expect => {
    const property = ZsDeclProperty.create(
        "value",
        z.object({ id: z.number() })
    )
    expect(zs_member_shape_of(property)).to_equal(
        type<{ value: { id: number } }>
    )

    const optional = property.optional()
    expect(zs_member_shape_of(optional)).to_equal(
        type<{ value?: { id: number } }>
    )

    const protectedProperty = optional.access("protected")
    expect(zs_member_shape_of(protectedProperty)).to_equal(
        type<{ value?: { id: number } }>
    )

    const readonlyProperty = protectedProperty.readonly()
    expect(zs_member_shape_of(readonlyProperty)).to_equal(
        type<{ value?: { readonly id: number } }>
    )
})

declare.it("preserves method signatures and optional shape entries", expect => {
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const method = ZsDeclMethod.create("run", [fn])
    expect(type_of(method.def.zsType)).to_equal(type<ZsMemberKind.Method>)
    expect(type_of(method.def.optional)).to_equal(type<false>)
    expect(type_of(method.name)).to_equal(type<"run">)
    expect(zs_member_shape_of(method)).to_equal(
        type<{ run: (arg: string) => number }>
    )
    expect(zs_member_shape_of(ZsDeclCallSignatures.create([fn]))).to_equal(
        type<(arg: string) => number>
    )

    const optional = method.optional().access("private")
    expect(zs_member_shape_of(optional)).to_equal(
        type<{ run?: ((arg: string) => number) | undefined }>
    )

    const maybe = ZsDeclMethod.create("maybe", [fn]).optional()
    const property = ZsDeclProperty.create("callback", fn)
    type Shape = getOwnShape<typeof method | typeof maybe | typeof property>
    expect(type<Shape>).to_equal(
        type<{
            run: (arg: string) => number
            maybe?: ((arg: string) => number) | undefined
            callback: (arg: string) => number
        }>
    )
})

declare.it("decodes composed member shapes and implemented bodies", expect => {
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const factory = new ModuleScopedFactory()
    const contract = factory.Interface("Contract", function* () {
        yield this.Property("name", z.string())
        yield this.Method("run", fn).optional()
    })
    const implementation = factory.Class("Worker", function* () {
        yield this.AutoImplements(contract)
        yield this.Property("enabled", z.boolean())
        yield this.Constructor(z.tuple([]))
    })
    expect(zs_type_of(contract)).to_equal(
        type<{ name: string; run?: ((arg: string) => number) | undefined }>
    )
    expect(zs_type_of(implementation)).to_equal(
        type<{
            name: string
            run?: ((arg: string) => number) | undefined
            enabled: boolean
        }>
    )
    expect(zs_type_of(implementation.body.schema)).to_equal(
        type<{
            name: string
            run?: ((arg: string) => number) | undefined
            enabled: boolean
        }>
    )
})

declare.it("decodes type arguments after each variable modifier", expect => {
    const variable = ZsTypeVar.create("T")
    const initialArg = variable.arg
    expect(zs_type_of(initialArg)).to_equal(type<unknown>)

    const constrained = variable.extends(z.string())
    const constrainedArg = constrained.arg
    expect(zs_type_of(constrainedArg)).to_equal(type<string>)

    const defaulted = constrained.default(z.literal("fallback"))
    const defaultedArg = defaulted.arg
    expect(zs_type_of(defaultedArg)).to_equal(type<string>)

    const constant = defaulted.const(true)
    const constantArg = constant.arg
    expect(zs_type_of(constantArg)).to_equal(type<string>)

    const covariant = constant.variance("out")
    const covariantArg = covariant.arg
    expect(zs_type_of(covariantArg)).to_equal(type<string>)
})

declare.it(
    "constrains defaults using schema input rather than output",
    expect => {
        const variable = ZsTypeVar.create("T")
        const constrained = variable.extends(z.string())
        expect(type_of(constrained.def.default)).to_equal(type<null>)
        const parsedLength = z.string().transform(value => value.length)
        const defaulted = constrained.default(parsedLength)
        const defaultSchema = defaulted.def.default
        expect(type<z.input<typeof defaultSchema>>).to_equal(type<string>)
        expect(zs_type_of(defaultSchema)).to_equal(type<number>)

        const alias = ZsTypeAlias.create("Default", () => z.literal("text"))
        const aliasDefault = constrained.default(alias)
        const aliasSchema = aliasDefault.def.default
        expect(zs_type_of(aliasSchema)).to_equal(type<"text">)

        // @ts-expect-error A number input does not satisfy the string constraint.
        constrained.default(z.number())
    }
)
