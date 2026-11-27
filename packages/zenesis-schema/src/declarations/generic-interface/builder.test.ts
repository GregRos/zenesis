import { z } from "zod"
import {
    ZsDeclKind,
    ZsGenericInterface,
    ZsGenericInterfaceBuilder,
    ZsInterface,
    ZsMemberProvider,
    ZsProperty,
    ZsTypeVar
} from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const vars: [ZsTypeVar<"T">] = [ZsTypeVar.create("T")]
const builder = ZsGenericInterface.create(
    vars,
    function* () {
        yield ZsProperty.create(z.string()).Declare("name")
    },
    scope
)
const base = ZsInterface.create(() => [], scope).Declare("Base")

it("is created without heritage types, with its variables, and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsGenericInterfaceBuilder)
    expect(builder).toMatchObject({
        _attrs: { extends: [], vars, members: expect.any(ZsMemberProvider) },
        _extras: { owner: scope }
    })
})

it("extends returns a new builder with the heritage types", () => {
    expectBuilderUpdate(builder, b => b.extends(base), { attrs: { extends: [base] } })
})

it("add returns a new builder with a new member provider", () => {
    expectBuilderUpdate(builder, b => b.add(() => []), {
        attrs: { members: expect.any(ZsMemberProvider) }
    })
})

it("Declare creates a generic interface from its name, attributes, and owner", () => {
    const declaration = builder.extends(base).Declare("Contract")
    expect(declaration).toBeInstanceOf(ZsGenericInterface)
    expect(declaration.def).toMatchObject({
        zsType: ZsDeclKind.GenericInterface,
        name: "Contract",
        extends: [base],
        vars,
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare("Contract", explicit).def.owner).toBe(explicit)
})
