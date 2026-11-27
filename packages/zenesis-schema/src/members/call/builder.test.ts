import { z } from "zod"
import { ZsCall, ZsCallBuilder, ZsFunction, ZsMemberKind } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const text = ZsFunction.create(z.string()).returns(z.number())
const number = ZsFunction.create(z.number()).returns(z.string())
const builder = ZsCall.create([text], scope)

it("is created with its overloads and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsCallBuilder)
    expect(builder).toMatchObject({ _attrs: { overloads: [text] }, _extras: { owner: scope } })
})

it("add returns a new builder with the overloads appended", () => {
    expectBuilderUpdate(builder, b => b.add([number]), { attrs: { overloads: [text, number] } })
})

it("describe returns a new builder with the description", () => {
    expectBuilderUpdate(builder, b => b.describe("call"), { extras: { description: "call" } })
})

it("Declare creates a call signature from its attributes and extras", () => {
    const member = builder.add([number]).describe("call").Declare()
    expect(member).toBeInstanceOf(ZsCall)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.CallSignature,
        overloads: [text, number],
        description: "call",
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare(explicit).def.owner).toBe(explicit)
})
