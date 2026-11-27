import { z } from "zod"
import { ZsFunction, ZsMemberKind, ZsMethod, ZsMethodBuilder } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const text = ZsFunction.create(z.string()).returns(z.number())
const number = ZsFunction.create(z.number()).returns(z.string())
const builder = ZsMethod.create([text], scope)

it("is created required and public with its overloads and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsMethodBuilder)
    expect(builder).toMatchObject({
        _attrs: { overloads: [text], optional: "required", access: "" },
        _extras: { owner: scope }
    })
})

it("optional returns a new optional builder", () => {
    expectBuilderUpdate(builder, b => b.optional(), { attrs: { optional: "optional" } })
})

it("optional(false) returns a new required builder", () => {
    expectBuilderUpdate(builder.optional(), b => b.optional(false), {
        attrs: { optional: "required" }
    })
})

it.each(["protected", "private"] as const)(
    "access returns a new builder with %s access",
    access => {
        expectBuilderUpdate(builder, b => b.access(access), { attrs: { access } })
    }
)

it("overloads returns a new builder with the overloads appended", () => {
    expectBuilderUpdate(builder, b => b.overloads([number]), {
        attrs: { overloads: [text, number] }
    })
})

it("describe returns a new builder with the description", () => {
    expectBuilderUpdate(builder, b => b.describe("run"), { extras: { description: "run" } })
})

it("Declare creates a method from its name, attributes, and extras", () => {
    const member = builder.optional().access("private").describe("run").Declare("run")
    expect(member).toBeInstanceOf(ZsMethod)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.Method,
        name: "run",
        overloads: [text],
        optional: "optional",
        access: "private",
        description: "run",
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare("run", explicit).def.owner).toBe(explicit)
})
