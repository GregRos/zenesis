import { z } from "zod"
import { ZsDeclKind, ZsValue, ZsValueBuilder, type ZsValueKind } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

const scope = owner()
const annotation = z.number()
const builder = ZsValue.create(annotation, scope)

it("is created as a const with its annotation and owned by the given owner", () => {
    expect(builder).toBeInstanceOf(ZsValueBuilder)
    expect(builder).toMatchObject({
        _attrs: { annotation, style: "const" },
        _extras: { owner: scope }
    })
})

it.each(["let", "var", "function"] as const satisfies ZsValueKind[])(
    "style returns a new builder with the %s style",
    style => {
        expectBuilderUpdate(builder, b => b.style(style), { attrs: { style } })
    }
)

it("describe returns a new builder with the description", () => {
    expectBuilderUpdate(builder, b => b.describe("count"), { extras: { description: "count" } })
})

it("Declare creates a value from its name, attributes, and extras", () => {
    const declaration = builder.style("let").describe("count").Declare("count")
    expect(declaration).toBeInstanceOf(ZsValue)
    expect(declaration.def).toMatchObject({
        zsType: ZsDeclKind.Value,
        name: "count",
        annotation,
        style: "let",
        description: "count",
        owner: scope
    })
})

it("Declare prefers an explicit owner", () => {
    const explicit = owner()
    expect(builder.Declare("count", explicit).def.owner).toBe(explicit)
})
