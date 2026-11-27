import { z } from "zod"
import { ZsDeclKind, ZsTypeAlias, ZsTypeAliasBuilder } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const definition = () => z.string()
const builder = ZsTypeAlias.create(definition, scope)

it("is created with its definition and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsTypeAliasBuilder)
    expect(builder).toMatchObject({ _attrs: { definition }, _extras: { owner: scope } })
})

it("describe returns a new builder with the description", () => {
    expectBuilderUpdate(builder, b => b.describe("text"), { extras: { description: "text" } })
})

it("Declare creates a type alias from its name, attributes, and extras", () => {
    const declaration = builder.describe("text").Declare("Text")
    expect(declaration).toBeInstanceOf(ZsTypeAlias)
    expect(declaration.def).toMatchObject({
        zsType: ZsDeclKind.TypeAlias,
        name: "Text",
        definition,
        description: "text",
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare("Text", explicit).def.owner).toBe(explicit)
})
