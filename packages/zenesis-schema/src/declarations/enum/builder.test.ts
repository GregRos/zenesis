import { ZsDeclKind, ZsEnum, ZsEnumBuilder } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const definition = { Red: "red", Blue: "blue" } as const
const builder = ZsEnum.create(definition, scope)

it("is created with its definition and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsEnumBuilder)
    expect(builder).toMatchObject({ _attrs: { definition }, _extras: { owner: scope } })
})

it("describe returns a new builder with the description", () => {
    expectBuilderUpdate(builder, b => b.describe("colors"), { extras: { description: "colors" } })
})

it("Declare creates an enum from its name, attributes, and extras", () => {
    const declaration = builder.describe("colors").Declare("Color")
    expect(declaration).toBeInstanceOf(ZsEnum)
    expect(declaration.def).toMatchObject({
        zsType: ZsDeclKind.Enum,
        name: "Color",
        definition,
        description: "colors",
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare("Color", explicit).def.owner).toBe(explicit)
})
