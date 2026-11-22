import { jest } from "@jest/globals"
import {
    REGISTER,
    ZsWorld,
    ZsEnum,
    ZsTypeAlias,
    ZsTypeVar,
    ZsProperty,
    ZsMemberKind,
    ZsFunction,
    ZsMethod,
    ZsCall,
    DeclarationFactory,
    type ZsMemberNodeTable,
    type $MembersShape
} from "@lib"
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of, zs_type_of } from "./d-helpers.js"

type Flat<T> = { [K in keyof T]: T[K] }

function owner() {
    return { [REGISTER]: jest.fn(() => "0") }
}

declare.it("exposes only yielded declarations through module exports", expect => {
    const file = ZsWorld.create("root")
        .file(function* () {
            this.typeAlias(() => z.number()).Declare("Local")
            yield this.typeAlias(() => z.string()).Declare("Public")
        })
        .Declare("models.ts")
    expect(type<keyof typeof file.proxy>).to_equal(type<"Public">)
    expect(zs_type_of(file.body.pull("Public"))).to_equal(type<string>)
    expect(zs_type_of(file.proxy.Public)).to_equal(type<string>)
})

declare.it("requires member discriminators on member definitions", expect => {
    type MemberDef = ZsMemberNodeTable[keyof ZsMemberNodeTable]["def"]
    expect(type<MemberDef extends { zsType: ZsMemberKind } ? true : false>).to_equal(type<true>)
    expect(type<Extract<"memberName", keyof MemberDef>>).to_equal(type<never>)

    const property = ZsProperty.create(z.string(), owner()).Declare("name")
    expect(type_of(property.def.zsType)).to_equal(type<ZsMemberKind.Property>)
    const variable = ZsTypeVar.create("T")
    expect(type_of(variable.def.zsType)).to_equal(type<ZsMemberKind.TypeVar>)
})

declare.it("decodes aliases without losing literals or optional fields", expect => {
    const alias = ZsTypeAlias.create(
        () => z.object({ name: z.string(), age: z.number().optional() }),
        owner()
    ).Declare("Profile")
    expect(zs_type_of(alias)).to_equal(type<{ name: string; age?: number }>)

    const literal = ZsTypeAlias.create(() => z.literal("ready"), owner()).Declare("Status")
    expect(zs_type_of(literal)).to_equal(type<"ready">)
})

declare.it("decodes string and numeric enum declarations", expect => {
    const strings = ZsEnum.create({ Red: "red", Blue: "blue" } as const, owner()).Declare("Color")
    expect(zs_type_of(strings)).to_equal(type<"red" | "blue">)

    const numbers = ZsEnum.create({ Up: 0, Down: 1 } as const, owner()).Declare("Direction")
    expect(zs_type_of(numbers)).to_equal(type<0 | 1>)
})

declare.it("preserves property types through access modifiers", expect => {
    const builder = ZsProperty.create(z.object({ id: z.number() }), owner())
    expect(zs_member_shape_of(builder.Declare("value"))).to_equal(type<{ value: { id: number } }>)

    const protectedProperty = builder.access("protected").Declare("value")
    expect(zs_member_shape_of(protectedProperty)).to_equal(type<{ value: { id: number } }>)

    const optional = ZsProperty.create(z.object({ id: z.number() }).readonly(), owner()).optional()
    expect(zs_member_shape_of(optional.access("private").Declare("value"))).to_equal(
        type<{ value?: { readonly id: number } }>
    )
})

declare.it("preserves required method signatures through access modifiers", expect => {
    const scope = owner()
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const method = ZsMethod.create([fn], scope).Declare("run")
    expect(type_of(method.def.zsType)).to_equal(type<ZsMemberKind.Method>)
    expect(type_of(method.def.name)).to_equal(type<"run">)
    expect(zs_member_shape_of(method)).to_equal(type<{ run: (arg: string) => number }>)
    expect(zs_member_shape_of(ZsCall.create([fn], scope).Declare())).to_equal(
        type<(arg: string) => number>
    )

    const privateMethod = ZsMethod.create([fn], scope).access("private").Declare("run")
    expect(type_of(privateMethod)).to_equal(type<typeof method>)
    expect(zs_member_shape_of(privateMethod)).to_equal(type<{ run: (arg: string) => number }>)

    const other = ZsMethod.create([fn], scope).Declare("other")
    const property = ZsProperty.create(fn, scope).Declare("callback")
    type Shape = $MembersShape<typeof method | typeof other | typeof property>
    expect(type<Flat<Shape>>).to_equal(
        type<{
            run: (arg: string) => number
            other: (arg: string) => number
            callback: (arg: string) => number
        }>
    )
})

declare.it("decodes composed member shapes", expect => {
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const factory = new DeclarationFactory(owner())
    const contract = factory
        .interface(function* () {
            yield this.property(z.string()).Declare("name")
            yield this.method([fn]).Declare("run")
        })
        .Declare("Contract")
    const implementation = factory
        .class(function* () {
            yield this.property(z.boolean()).Declare("enabled")
            yield this.classConstructor(z.tuple([])).Declare()
        })
        .Declare("Worker")
    expect(type<Flat<z.output<typeof contract>>>).to_equal(
        type<{ name: string; run: (arg: string) => number }>
    )
    expect(zs_type_of(implementation)).to_equal(type<{ enabled: boolean }>)
    expect(zs_type_of(implementation.body.resolveValidator())).to_equal(type<{ enabled: boolean }>)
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

declare.it("constrains defaults using schema input rather than output", expect => {
    const variable = ZsTypeVar.create("T")
    const constrained = variable.extends(z.string())
    expect(type_of(constrained.def.default)).to_equal(type<null>)
    const parsedLength = z.string().transform(value => value.length)
    const defaulted = constrained.default(parsedLength)
    const defaultSchema = defaulted.def.default
    expect(type<z.input<typeof defaultSchema>>).to_equal(type<string>)
    expect(zs_type_of(defaultSchema)).to_equal(type<number>)

    const alias = ZsTypeAlias.create(() => z.literal("text"), owner()).Declare("Default")
    const aliasDefault = constrained.default(alias)
    const aliasSchema = aliasDefault.def.default
    expect(zs_type_of(aliasSchema)).to_equal(type<"text">)

    // @ts-expect-error A number input does not satisfy the string constraint.
    constrained.default(z.number())
})
