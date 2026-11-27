import { z } from "zod"
import { ZsMemberKind, ZsProperty, ZsPropertyBuilder } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const type = z.string()
const builder = ZsProperty.create(type, scope)

it("is created required, mutable, and public with its type and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsPropertyBuilder)
    expect(builder).toMatchObject({
        _attrs: { type, optional: "required", readonly: "mutable", access: "" },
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

it("readonly returns a new readonly builder", () => {
    expectBuilderUpdate(builder, b => b.readonly(), { attrs: { readonly: "readonly" } })
})

it("readonly(false) returns a new mutable builder", () => {
    expectBuilderUpdate(builder.readonly(), b => b.readonly(false), {
        attrs: { readonly: "mutable" }
    })
})

it.each(["protected", "private"] as const)(
    "access returns a new builder with %s access",
    access => {
        expectBuilderUpdate(builder, b => b.access(access), { attrs: { access } })
    }
)

it("describe returns a new builder with the description", () => {
    expectBuilderUpdate(builder, b => b.describe("name"), { extras: { description: "name" } })
})

it("Declare creates a property from its name, attributes, and extras", () => {
    const member = builder
        .optional()
        .readonly()
        .access("protected")
        .describe("name")
        .Declare("name")
    expect(member).toBeInstanceOf(ZsProperty)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.Property,
        name: "name",
        type,
        optional: "optional",
        readonly: "readonly",
        access: "protected",
        description: "name",
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare("name", explicit).def.owner).toBe(explicit)
})
