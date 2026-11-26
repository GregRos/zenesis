import { jest } from "@jest/globals"
import { z } from "zod"
import { REGISTER } from "@lib/core/owners/owner"
import { OriginContextTracker } from "@lib/core/owners/owner-tracker"
import { DeclarationFactory } from "@lib/modules/body/factory/declaration-factory"
import { ZsEnum } from "@lib/declarations/enum/enum"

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

it("preserves its ownership when builders are declared outside its scope", () => {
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
        const declared = alias.Declare("Alias")
        expect(declared.def).toMatchObject({ owner: scope, description: "description" })
        expect(declared.resolveDefinition()).toBe(schema)
        expect(alias.Declare("Override", other).def.owner).toBe(other)
    })
})
