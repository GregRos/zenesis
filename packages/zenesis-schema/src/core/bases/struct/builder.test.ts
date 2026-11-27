import { OriginContextTracker, ZsBuilder, type ZsOwner } from "@lib"
import { expectBuilderUpdate, owner } from "@testing"

class TestBuilder extends ZsBuilder<{ value: number }> {
    describe(description: string) {
        return this._withExtras({ description })
    }
    resolveOwner(explicit?: ZsOwner) {
        return this._requireDefaultOwner(explicit)
    }
}

it("starts with empty extras when none are given", () => {
    expect(new TestBuilder({ value: 1 })).toMatchObject({ _attrs: { value: 1 }, _extras: {} })
})

it("returns a new builder of the same class with merged extras from _withExtras", () => {
    const builder = new TestBuilder({ value: 1 }, { owner: owner() })
    expectBuilderUpdate(builder, b => b.describe("text"), { extras: { description: "text" } })
})

describe("_requireDefaultOwner", () => {
    it("prefers the explicit owner", () => {
        const explicit = owner()
        const builder = new TestBuilder({ value: 1 }, { owner: owner() })
        expect(OriginContextTracker.run(owner(), () => builder.resolveOwner(explicit))).toBe(
            explicit
        )
    })

    it("falls back to the builder's owner before the ambient one", () => {
        const scope = owner()
        const builder = new TestBuilder({ value: 1 }, { owner: scope })
        expect(OriginContextTracker.run(owner(), () => builder.resolveOwner())).toBe(scope)
    })

    it("falls back to the ambient owner", () => {
        const ambient = owner()
        const builder = new TestBuilder({ value: 1 })
        expect(OriginContextTracker.run(ambient, () => builder.resolveOwner())).toBe(ambient)
    })

    it("throws when no owner is available", () => {
        expect(() => new TestBuilder({ value: 1 }).resolveOwner()).toThrow(
            "No owner context available"
        )
    })
})
