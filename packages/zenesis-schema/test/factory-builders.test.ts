import { jest } from "@jest/globals"
import { z } from "zod"
import { REGISTER } from "../lib/_new_2/core/owners/owner.js"
import { OriginContextTracker } from "../lib/_new_2/core/owners/owner-tracker.js"
import { ZsDeclarationProvider } from "../lib/_new_2/providers/declaration/declaration-provider.js"
import { ZsProperty } from "../lib/_new_2/members/property/property.js"
import { ZsCall, ZsConstruct, ZsConstructor, ZsIndexer } from "../lib/_new_2/members/index.js"
import { MemberFactory } from "../lib/_new_2/providers/member/member-factory.js"
import { declare, type, type_of } from "declare-it"
import { zs_type_of } from "./d-helpers.js"
import type { $ClassShape } from "../lib/_new_2/declarations/shared.js"
import type { $MemberShape } from "../lib/_new_2/members/shared.js"
import { ZsMethod } from "../lib/_new_2/members/method/method.js"
import { ZsFunction } from "../lib/expressions/function.js"

import { DeclarationFactory } from "../lib/_new_2/providers/declaration/declaration-factory.js"
import { ZsTypeAlias } from "../lib/_new_2/declarations/type-alias/type-alias.js"
import { ZsEnum } from "../lib/_new_2/declarations/enum/enum.js"
import { _ZsInstantiation } from "../lib/_new_2/declarations/generics/instantiation.js"

function owner() {
    return { [REGISTER]: jest.fn(() => "0") }
}

it("creates member builders on the member classes and retains optional owners through modifiers", () => {
    const scope = owner()
    const other = owner()
    const fn = ZsFunction.create().returns(z.number())
    const property = ZsProperty.create(z.string(), scope).readonly().optional()
    const method = ZsMethod.create([fn], scope).optional()
    const indexer = ZsIndexer.create(z.string(), z.number(), scope).readonly()
    const constructor = ZsConstructor.create(z.tuple([]), scope).access("private")
    const call = ZsCall.create([fn], scope).add([fn])
    const construct = ZsConstruct.create([fn], scope).describe("construct")
    expect(scope[REGISTER]).not.toHaveBeenCalled()
    OriginContextTracker.run(other, () => {
        const members = [
            property.Declare("value"),
            method.Declare("run"),
            indexer.Declare(),
            constructor.Declare(),
            call.Declare(),
            construct.Declare()
        ]
        for (const member of members) {
            expect(member.def.owner).toBe(scope)
        }
        expect(ZsProperty.create(z.string()).Declare("ambient").def.owner).toBe(other)
        expect(property.Declare("override", other).def.owner).toBe(other)
    })
    expect(scope[REGISTER]).toHaveBeenCalledTimes(6)
})

it("passes factory ownership to every member builder for declaration outside its context", () => {
    const scope = owner()
    const other = owner()
    const factory = new MemberFactory({ def: { id: "parent" } }, scope)
    const fn = ZsFunction.create().returns(z.number())
    const property = factory.property(z.string()).optional()
    const method = factory.method([fn]).access("private")
    const indexer = factory.indexer(z.string(), z.number()).readonly()
    const constructor = factory.classConstructor(z.tuple([])).describe("constructor")
    const call = factory.call([fn]).describe("call")
    const construct = factory.construct([fn]).describe("construct")
    expect(scope[REGISTER]).not.toHaveBeenCalled()
    OriginContextTracker.run(other, () => {
        const members = [
            property.Declare("value"),
            method.Declare("run"),
            indexer.Declare(),
            constructor.Declare(),
            call.Declare(),
            construct.Declare()
        ]
        for (const member of members) {
            expect(member.def.owner).toBe(scope)
        }
        expect(members[0].def).toMatchObject({ access: "public" })
    })
    expect(scope[REGISTER]).toHaveBeenCalledTimes(6)
    expect(other[REGISTER]).not.toHaveBeenCalled()
})

it("returns owned builders without declaring or executing their producers", () => {
    const scope = owner()
    const factory = new DeclarationFactory(scope)
    const members = jest.fn(() => [])
    const definition = jest.fn(() => z.string())
    const annotation = z.number()
    const builders = [
        factory.class(members).abstract(true),
        factory.interface(members).extends(),
        factory.typeAlias(definition).describe("alias"),
        factory.enum({ Red: "red", Blue: "blue" }).describe("enum"),
        factory.const(annotation).describe("constant"),
        factory.let(annotation),
        factory.var(annotation),
        factory.function(annotation)
    ]
    for (const builder of builders) {
        expect(builder).toMatchObject({ _extras: { owner: scope } })
        expect(builder).not.toHaveProperty("def")
    }
    expect(scope[REGISTER]).not.toHaveBeenCalled()
    expect(members).not.toHaveBeenCalled()
    expect(definition).not.toHaveBeenCalled()
})

it("preserves factory ownership when declaring builders outside their scope", () => {
    const scope = owner()
    const other = owner()
    const factory = new DeclarationFactory(scope)
    const schema = z.string()
    const alias = factory.typeAlias(() => schema).describe("description")
    OriginContextTracker.run(other, () => {
        expect(
            factory
                .class(() => [])
                .abstract(true)
                .Declare("Class").def.owner
        ).toBe(scope)
        expect(
            factory
                .interface(() => [])
                .extends()
                .Declare("Interface").def.owner
        ).toBe(scope)
        const enumDeclaration = factory.enum({ Red: "red" }).Declare("Color")
        expect(enumDeclaration).toBeInstanceOf(ZsEnum)
        expect(enumDeclaration.def.owner).toBe(scope)
        expect(enumDeclaration.actsLike.parse("red")).toBe("red")
        const declared = alias.Declare("Alias")
        expect(declared.def.owner).toBe(scope)
        expect(declared.def.description).toBe("description")
        expect(declared.actsLike).toBe(schema)
        expect(alias.Declare("Override", other).def.owner).toBe(other)
        expect(ZsTypeAlias.create(() => schema).Declare("Ambient").def.owner).toBe(other)
    })
    expect(
        ZsTypeAlias.create(() => schema, scope)
            .describe("explicit")
            .Declare("Explicit").def.owner
    ).toBe(scope)
})

it("returns owned generic builders with the refined variables and lazy producers", () => {
    const scope = owner()
    const factory = new DeclarationFactory(scope)
        .forall("T")
        .where("T", variable => variable.extends(z.string()))
    const members = jest.fn(() => [])
    const definition = jest.fn(() => z.string())
    const builders = [
        factory.class(members).abstract(true),
        factory.interface(members).extends(),
        factory.typeAlias(definition).describe("generic alias")
    ]
    for (const builder of builders) {
        expect(builder).toMatchObject({
            _extras: { owner: scope },
            _attrs: { vars: [{ def: { name: "T", extends: expect.anything() } }] }
        })
        expect(builder).not.toHaveProperty("def")
    }
    expect(scope[REGISTER]).not.toHaveBeenCalled()
    expect(members).not.toHaveBeenCalled()
    expect(definition).not.toHaveBeenCalled()
    for (const [index, builder] of builders.entries()) {
        const declaration = builder.Declare(`Generic${index}`)
        expect(declaration.def.owner).toBe(scope)
        expect(declaration.def.id).toBe("0")
    }
    expect(scope[REGISTER]).toHaveBeenCalledTimes(3)
})

it("makes generic class, interface, and alias instances without substituting arguments", () => {
    const factory = new DeclarationFactory(owner()).forall("T", "U")
    const members = function* () {
        yield ZsProperty.create(z.string()).Declare("value")
    }
    const declarations = [
        factory.class(members).Declare("Class"),
        factory.interface(members).Declare("Interface"),
        factory.typeAlias(() => z.object({ value: z.string() })).Declare("Alias")
    ]
    const args: [z.ZodLiteral<"hello">, z.ZodNumber] = [z.literal("hello"), z.number()]
    for (const generic of declarations) {
        const instance = generic.make(...args)
        expect(instance).toBeInstanceOf(_ZsInstantiation)
        expect(instance.def.generic).toBe(generic)
        expect(instance.def.args).toEqual(args)
        expect(instance.actsLike).toBe(generic.instanceSchema)
        expect(generic.instanceSchema.parse({ value: "other" })).toEqual({
            value: "other"
        })
        expect(instance.parse({ value: "other" })).toEqual({ value: "other" })
        expect(instance.safeParse({ value: 1 }).success).toBe(false)
    }
})

declare.it("retains class and member shapes through internal metadata", expect => {
    const factory = new DeclarationFactory(owner())
    const property = ZsProperty.create(z.string()).Declare("value")
    const members = () => [property]
    const clss = factory.class(members).Declare("Class")
    const iface = factory.interface(members).Declare("Interface")
    expect(type<$MemberShape<typeof property>>).to_equal(type<{ value: string }>)
    expect(type<$ClassShape<typeof clss>>).to_equal(type<{ value: string }>)
    expect(type<$ClassShape<typeof iface>>).to_equal(type<{ value: string }>)
    expect(type<$ClassShape<typeof clss.def.members>>).to_equal(type<{ value: string }>)
    const fn = ZsFunction.create().args(z.string()).returns(z.number())
    expect(type<$MemberShape<ZsMethod<"run", [typeof fn], "required">>>).to_equal(
        type<{ run: (value: string) => number }>
    )
})

declare.it("preserves make argument tuples and enforces legacy constraints", expect => {
    const factory = new DeclarationFactory(owner())
        .forall("T", "U")
        .where("T", variable => variable.extends(z.string()))
        .where("U", variable => variable.extends(z.number()))
    const members = function* () {
        yield ZsProperty.create(z.string()).Declare("value")
    }
    const clss = factory.class(members).Declare("Class")
    const iface = factory.interface(members).Declare("Interface")
    const alias = factory.typeAlias(() => z.boolean()).Declare("Alias")
    const instance = clss.make(z.literal("hello"), z.literal(1))
    expect(type_of(instance.def.generic)).to_equal(type<typeof clss>)

    expect(zs_type_of(instance)).to_equal(type<{ value: string }>)
    expect(zs_type_of(clss.instanceSchema)).to_equal(type<{ value: string }>)
    expect(zs_type_of(iface.instanceSchema)).to_equal(type<{ value: string }>)
    expect(zs_type_of(alias.instanceSchema)).to_equal(type<boolean>)
    expect(zs_type_of(iface.make(z.string(), z.number()))).to_equal(type<{ value: string }>)
    expect(zs_type_of(alias.make(z.string(), z.number()))).to_equal(type<boolean>)
    alias.make(
        z.string().transform(value => value.length),
        z.number()
    )
    // @ts-expect-error Every variable requires an argument.
    clss.make(z.string())
    // @ts-expect-error Every variable requires an argument.
    iface.make(z.string())
    // @ts-expect-error Every variable requires an argument.
    alias.make(z.string())
    // @ts-expect-error Extra arguments are rejected.
    clss.make(z.string(), z.number(), z.boolean())
    // @ts-expect-error Extra arguments are rejected.
    iface.make(z.string(), z.number(), z.boolean())
    // @ts-expect-error Extra arguments are rejected.
    alias.make(z.string(), z.number(), z.boolean())
    // @ts-expect-error Constraints are checked by position.
    clss.make(z.number(), z.string())
    // @ts-expect-error Constraints are checked by position.
    iface.make(z.number(), z.string())
    // @ts-expect-error Constraints are checked by position.
    alias.make(z.number(), z.string())
})

it("adapts factory callbacks in create and derives member IDs from their declarations", () => {
    const provider = ZsDeclarationProvider.create(({ owner }) => {
        const factory = new DeclarationFactory(owner)
        return [
            factory
                .interface(function* () {
                    expect(this.self.def.id).toBe("root:Contract")
                    yield this.property(z.string()).Declare("name")
                })
                .Declare("Contract"),
            factory
                .forall("T")
                .interface(function* ({ T }) {
                    expect(this.self.def.id).toBe("root:Container")
                    yield this.property(T).Declare("value")
                })
                .Declare("Container")
        ]
    })
    const result = provider.provide({ def: { id: "root" } })
    const contract = result.pull("Contract")
    const container = result.pull("Container")
    const [property] = contract.members
    const [genericProperty] = container.members
    expect(property.def.id).toBe("root:Contract.name")
    expect(genericProperty.def.id).toBe("root:Container.value")
    expect(property.def.owner).not.toBe(contract.def.owner)
    expect(genericProperty.def.owner).not.toBe(property.def.owner)
    expect(OriginContextTracker.current).toBeUndefined()
})
