import { z } from "zod"
import {
    ZsClass,
    ZsDeclKind,
    ZsGenericClass,
    ZsGenericClassBuilder,
    ZsMemberProvider,
    ZsProperty,
    ZsTypeVar
} from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const vars: [ZsTypeVar<"T">] = [ZsTypeVar.create("T")]
const builder = ZsGenericClass.create(
    vars,
    function* () {
        yield ZsProperty.create(z.string()).Declare("name")
    },
    scope
)
const parent = ZsClass.create(() => [], scope).Declare("Base")

it("is created concrete, without a parent, with its variables, and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsGenericClassBuilder)
    expect(builder).toMatchObject({
        _attrs: { abstract: false, parent: null, vars, members: expect.any(ZsMemberProvider) },
        _extras: { owner: scope }
    })
})

it("abstract returns a new builder with the abstract flag", () => {
    expectBuilderUpdate(builder, b => b.abstract(true), { attrs: { abstract: true } })
})

it("extends returns a new builder with the parent", () => {
    expectBuilderUpdate(builder, b => b.extends(parent), { attrs: { parent } })
})

it("add returns a new builder with a new member provider", () => {
    expectBuilderUpdate(builder, b => b.add(() => []), {
        attrs: { members: expect.any(ZsMemberProvider) }
    })
})

it("Declare creates a generic class from its name, attributes, and owner", () => {
    const declaration = builder.abstract(true).extends(parent).Declare("Box")
    expect(declaration).toBeInstanceOf(ZsGenericClass)
    expect(declaration.def).toMatchObject({
        zsType: ZsDeclKind.GenericClass,
        name: "Box",
        abstract: true,
        parent,
        vars,
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare("Box", explicit).def.owner).toBe(explicit)
})
