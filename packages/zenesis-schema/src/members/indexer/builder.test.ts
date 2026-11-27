import { z } from "zod"
import { ZsIndexer, ZsIndexerBuilder, ZsMemberKind } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const key = z.string()
const value = z.number()
const builder = ZsIndexer.create(key, value, scope)

it("is created mutable with its key and value and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsIndexerBuilder)
    expect(builder).toMatchObject({
        _attrs: { key, value, readonly: "mutable" },
        _extras: { owner: scope }
    })
})

it("key returns a new builder with the key", () => {
    const newKey = z.number()
    expectBuilderUpdate(builder, b => b.key(newKey), { attrs: { key: newKey } })
})

it("value returns a new builder with the value", () => {
    const newValue = z.boolean()
    expectBuilderUpdate(builder, b => b.value(newValue), { attrs: { value: newValue } })
})

it("readonly returns a new readonly builder", () => {
    expectBuilderUpdate(builder, b => b.readonly(), { attrs: { readonly: "readonly" } })
})

it("readonly(false) returns a new mutable builder", () => {
    expectBuilderUpdate(builder.readonly(), b => b.readonly(false), {
        attrs: { readonly: "mutable" }
    })
})

it("describe returns a new builder with the description", () => {
    expectBuilderUpdate(builder, b => b.describe("index"), { extras: { description: "index" } })
})

it("Declare creates an indexer from its attributes and extras", () => {
    const member = builder.readonly().describe("index").Declare()
    expect(member).toBeInstanceOf(ZsIndexer)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.Indexer,
        key,
        value,
        readonly: "readonly",
        description: "index",
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare(explicit).def.owner).toBe(explicit)
})
