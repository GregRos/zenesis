import { z } from "zod"
import { ZsDeclKind, ZsInterface, ZsInterfaceBuilder, ZsMemberProvider, ZsProperty } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const builder = ZsInterface.create(function* () {
    yield ZsProperty.create(z.string()).Declare("name")
}, scope)
const first = ZsInterface.create(() => [], scope).Declare("First")
const second = ZsInterface.create(() => [], scope).Declare("Second")

it("is created without heritage types and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsInterfaceBuilder)
    expect(builder).toMatchObject({
        _attrs: { extends: [], members: expect.any(ZsMemberProvider) },
        _extras: { owner: scope }
    })
})

it("extends returns a new builder with the heritage types", () => {
    expectBuilderUpdate(builder, b => b.extends(first, second), {
        attrs: { extends: [first, second] }
    })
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

it("Declare creates an interface from its name, attributes, and owner", () => {
    const declaration = builder.extends(first).Declare("Contract")
    expect(declaration).toBeInstanceOf(ZsInterface)
    expect(declaration.def).toMatchObject({
        zsType: ZsDeclKind.Interface,
        name: "Contract",
        extends: [first],
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare("Contract", explicit).def.owner).toBe(explicit)
})
