import { jest } from "@jest/globals"
import { z } from "zod"
import { REGISTER } from "@lib/core/owners/owner"
import { ZsTypeVar } from "@lib/core/generics/type-var"
import { DeclarationFactory } from "@lib/modules/body/factory/declaration-factory"

function owner() {
    return { [REGISTER]: jest.fn(() => "0") }
}

it("replaces a variable by name with where", () => {
    const replacement = ZsTypeVar.create("T").extends(z.string()).default(z.literal("fallback"))
    const generic = new DeclarationFactory(owner())
        .forall("T", "U")
        .where("T", () => replacement)
        .typeAlias(() => z.string())
        .Declare("Box")
    expect(generic.vars[0]).toBe(replacement)
    expect(generic.vars[1]).toMatchObject({ name: "U" })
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
        expect(declaration.id).toBe("0")
    }
    expect(scope[REGISTER]).toHaveBeenCalledTimes(3)
})
