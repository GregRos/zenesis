import { jest } from "@jest/globals"
import { OriginContextTracker } from "@lib/core/owners/owner-tracker"
import { REGISTER, ZsIndexer, ZsInterface, ZsMemberKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of } from "../../_testing/dit-helpers.js"

const owner = { [REGISTER]: () => "0" }

it("creates an indexer with key and value schemas", () => {
    const key = z.string()
    const value = z.number()
    const member = ZsIndexer.create(key, value).Declare(owner)
    expect(member).toBeInstanceOf(ZsIndexer)
    expect(member).not.toBeInstanceOf(z.ZodType)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.Indexer,
        key,
        value
    })
})

it("retains its explicit owner through modifiers when declared in another context", () => {
    const scope = { [REGISTER]: jest.fn(() => "0") }
    const other = { [REGISTER]: jest.fn(() => "1") }
    const builder = ZsIndexer.create(z.string(), z.number(), scope).readonly()
    expect(scope[REGISTER]).not.toHaveBeenCalled()
    OriginContextTracker.run(other, () => {
        expect(builder.Declare().def.owner).toBe(scope)
    })
    expect(scope[REGISTER]).toHaveBeenCalledTimes(1)
    expect(other[REGISTER]).not.toHaveBeenCalled()
})

it("allows indexed keys while validating declared properties against every indexer", () => {
    const counts = ZsInterface.create(function* () {
        yield this.property(z.number()).Declare("count")
        yield this.indexer(z.string(), z.number()).Declare()
        yield this.indexer(z.string(), z.number().nonnegative()).Declare()
    }).Declare("Counts", owner)
    expect(counts.parse({ count: 1, extra: 2 })).toEqual({ count: 1, extra: 2 })
    expect(counts.safeParse({ count: 1, extra: "bad" })).toMatchObject({ success: false })
    expect(counts.safeParse({ count: 1, extra: -1 })).toMatchObject({ success: false })
    expect(counts.safeParse({ extra: 2 })).toMatchObject({ success: false })
})

it("gets an ID from its kind and its position in the body", () => {
    const contract = ZsInterface.create(function* () {
        yield this.property(z.string()).Declare("name")
        yield this.indexer(z.string(), z.string()).Declare()
    }).Declare("Contract", owner)
    expect([...contract.members].map(member => member.id)).toEqual([
        "0.name",
        `${ZsMemberKind.Indexer}_1`
    ])
})

declare.it("infers string and literal indexer contributions", expect => {
    expect(zs_member_shape_of(ZsIndexer.create(z.string(), z.number()).Declare(owner))).to_equal(
        type<Record<string, number>>
    )
    expect(
        zs_member_shape_of(ZsIndexer.create(z.enum(["a", "b"]), z.boolean()).Declare(owner))
    ).to_equal(type<Record<"a" | "b", boolean>>)
})
