import { z } from "zod"
import { ZsConstructor, ZsConstructorBuilder, ZsMemberKind } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const args = z.tuple([z.string(), z.number().optional()])
const builder = ZsConstructor.create(args, scope)

it("is created public with its arguments and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsConstructorBuilder)
    expect(builder).toMatchObject({ _attrs: { args, access: "" }, _extras: { owner: scope } })
})

it.each(["protected", "private"] as const)(
    "access returns a new builder with %s access",
    access => {
        expectBuilderUpdate(builder, b => b.access(access), { attrs: { access } })
    }
)

it("describe returns a new builder with the description", () => {
    expectBuilderUpdate(builder, b => b.describe("init"), { extras: { description: "init" } })
})

it("Declare creates a constructor from its attributes and extras", () => {
    const member = builder.access("protected").describe("init").Declare()
    expect(member).toBeInstanceOf(ZsConstructor)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.Constructor,
        args,
        access: "protected",
        description: "init",
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare(explicit).def.owner).toBe(explicit)
})
