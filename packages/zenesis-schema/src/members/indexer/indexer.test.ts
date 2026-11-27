import { ZsIndexer, ZsInterface, ZsMemberKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of, owner } from "@testing"

const scope = owner()

it("creates an indexer with key and value schemas", () => {
    const key = z.string()
    const value = z.number()
    const member = ZsIndexer.create(key, value).Declare(scope)
    expect(member).toBeInstanceOf(ZsIndexer)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.Indexer,
        key,
        value
    })
})

it("allows indexed keys while validating declared properties against every indexer", () => {
    const counts = ZsInterface.create(function* () {
        yield this.property(z.number()).Declare("count")
        yield this.indexer(z.string(), z.number()).Declare()
        yield this.indexer(z.string(), z.number().nonnegative()).Declare()
    }).Declare("Counts", scope)
    expect(counts.parse({ count: 1, extra: 2 })).toEqual({ count: 1, extra: 2 })
    expect(counts.safeParse({ count: 1, extra: "bad" })).toMatchObject({ success: false })
    expect(counts.safeParse({ count: 1, extra: -1 })).toMatchObject({ success: false })
    expect(counts.safeParse({ extra: 2 })).toMatchObject({ success: false })
})

declare.it("infers string and literal indexer contributions", expect => {
    expect(zs_member_shape_of(ZsIndexer.create(z.string(), z.number()).Declare(scope))).to_equal(
        type<Record<string, number>>
    )
    expect(
        zs_member_shape_of(ZsIndexer.create(z.enum(["a", "b"]), z.boolean()).Declare(scope))
    ).to_equal(type<Record<"a" | "b", boolean>>)
})
