import { z } from "zod"
import { ZsConstruct, ZsConstructBuilder, ZsFunction, ZsMemberKind } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const text = ZsFunction.create(z.string()).returns(z.object({ name: z.string() }))
const number = ZsFunction.create(z.number()).returns(z.object({ id: z.number() }))
const builder = ZsConstruct.create([text], scope)

it("is created with its overloads and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsConstructBuilder)
    expect(builder).toMatchObject({ _attrs: { overloads: [text] }, _extras: { owner: scope } })
})

it("add returns a new builder with the overloads appended", () => {
    expectBuilderUpdate(builder, b => b.add([number]), { attrs: { overloads: [text, number] } })
})

it("describe returns a new builder with the description", () => {
    expectBuilderUpdate(builder, b => b.describe("new"), { extras: { description: "new" } })
})

it("Declare creates a construct signature from its attributes and extras", () => {
    const member = builder.add([number]).describe("new").Declare()
    expect(member).toBeInstanceOf(ZsConstruct)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.ConstructSignature,
        overloads: [text, number],
        description: "new",
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare(explicit).def.owner).toBe(explicit)
})
