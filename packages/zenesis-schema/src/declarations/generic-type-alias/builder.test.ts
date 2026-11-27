import { z } from "zod"
import { ZsDeclKind, ZsGenericTypeAlias, ZsGenericTypeAliasBuilder, ZsTypeVar } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const vars: [ZsTypeVar<"T">] = [ZsTypeVar.create("T")]
const definition = () => z.string()
const builder = ZsGenericTypeAlias.create(vars, definition, scope)

it("is created with its definition and variables and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsGenericTypeAliasBuilder)
    expect(builder).toMatchObject({ _attrs: { definition, vars }, _extras: { owner: scope } })
})

it("describe returns a new builder with the description", () => {
    expectBuilderUpdate(builder, b => b.describe("box"), { extras: { description: "box" } })
})

it("Declare creates a generic type alias from its name, attributes, and extras", () => {
    const declaration = builder.describe("box").Declare("Box")
    expect(declaration).toBeInstanceOf(ZsGenericTypeAlias)
    expect(declaration.def).toMatchObject({
        zsType: ZsDeclKind.GenericTypeAlias,
        name: "Box",
        definition,
        vars,
        description: "box",
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare("Box", explicit).def.owner).toBe(explicit)
})
