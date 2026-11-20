import { jest } from "@jest/globals"
import { z } from "zod"
import { OriginContextTracker, REGISTER } from "../lib/_new_2/owner.js"
import { ZsDeclarationProvider } from "../lib/_new_2/declarations/provider/provider.js"
import { ZsProperty } from "../lib/_new_2/members/property/property.js"

// Isolate the factories from the experimental member factory's initialization cycle.
jest.unstable_mockModule("../lib/_new_2/members/provider/factory.js", () => ({
    MemberFactory: class {
        constructor(readonly self: unknown) {}
    }
}))
const { DeclarationFactory } = await import(
    "../lib/_new_2/declarations/provider/factory.js"
)
const { ZsTypeAlias } = await import(
    "../lib/_new_2/declarations/type-alias/type-alias.js"
)

function owner() {
    return { [REGISTER]: jest.fn(() => "0") }
}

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
        expect(factory.class(() => []).abstract(true).Declare("Class").def.owner)
            .toBe(scope)
        expect(factory.interface(() => []).extends().Declare("Interface").def.owner)
            .toBe(scope)
        const declared = alias.Declare("Alias")
        expect(declared.def.owner).toBe(scope)
        expect(declared.def.description).toBe("description")
        expect(declared.actsLike).toBe(schema)
        expect(alias.Declare("Override", other).def.owner).toBe(other)
        expect(ZsTypeAlias.create(() => schema).Declare("Ambient").def.owner)
            .toBe(other)
    })
    expect(
        ZsTypeAlias.create(() => schema, scope)
            .describe("explicit")
            .Declare("Explicit").def.owner
    ).toBe(scope)
})

it("returns owned generic builders with the refined variables and lazy producers", () => {
    const scope = owner()
    const factory = new DeclarationFactory(scope).forall("T").where(
        "T",
        variable => variable.extends(z.string())
    )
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

it("adapts factory callbacks in create and derives member IDs from their declarations", () => {
    const provider = ZsDeclarationProvider.create(() => {
        const owner = OriginContextTracker.current
        if (!owner) {
            throw new Error("Expected an invocation owner")
        }
        const factory = new DeclarationFactory(owner)
        return [
            factory.interface(function* () {
                expect(this.self.def.id).toBe("root:Contract")
                yield ZsProperty.create(z.string()).Declare("name")
            }).Declare("Contract"),
            factory.forall("T").interface(function* ({ T }) {
                expect(this.self.def.id).toBe("root:Container")
                yield ZsProperty.create(T).Declare("value")
            }).Declare("Container")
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
