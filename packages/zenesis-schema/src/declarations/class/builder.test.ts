import { z } from "zod"
import { ZsClass, ZsClassBuilder, ZsDeclKind, ZsMemberProvider, ZsProperty } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const builder = ZsClass.create(function* () {
    yield ZsProperty.create(z.string()).Declare("name")
}, scope)
const parent = ZsClass.create(() => [], scope).Declare("Base")

it("is created concrete, without a parent, and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsClassBuilder)
    expect(builder).toMatchObject({
        _attrs: { abstract: false, parent: null, members: expect.any(ZsMemberProvider) },
        _extras: { owner: scope }
    })
})

it("abstract returns a new builder with the abstract flag", () => {
    expectBuilderUpdate(builder, b => b.abstract(true), { attrs: { abstract: true } })
})

it("extends returns a new builder with the parent", () => {
    expectBuilderUpdate(builder, b => b.extends(parent), { attrs: { parent } })
})

it("mixin returns a new builder with a new member provider", () => {
    expectBuilderUpdate(builder, b => b.mixin(() => []), {
        attrs: { members: expect.any(ZsMemberProvider) }
    })
})

it("mixin appends the mixed-in members", () => {
    const extended = builder
        .mixin(function* () {
            yield ZsProperty.create(z.boolean()).Declare("active")
        })
        .Declare("Extended")
    expect([...extended.members].map(member => member.name)).toEqual(["name", "active"])
})

it("Declare creates a class from its name, attributes, and owner", () => {
    const declaration = builder.abstract(true).extends(parent).Declare("Worker")
    expect(declaration).toBeInstanceOf(ZsClass)
    expect(declaration.def).toMatchObject({
        zsType: ZsDeclKind.Class,
        name: "Worker",
        abstract: true,
        parent,
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare("Worker", explicit).def.owner).toBe(explicit)
})
