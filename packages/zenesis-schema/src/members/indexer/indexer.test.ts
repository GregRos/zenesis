import { REGISTER, ZsIndexer, ZsMemberKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of } from "../../../test/d-helpers.js"

const owner = { [REGISTER]: () => "0" }

it("creates an indexer with key and value schemas", () => {
    const key = z.string()
    const value = z.number()
    const member = ZsIndexer.create(key, value).Declare(owner)
    expect(member).toBeInstanceOf(ZsIndexer)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.Indexer,
        key,
        value
    })
})

declare.it("infers string and literal indexer contributions", expect => {
    expect(
        zs_member_shape_of(ZsIndexer.create(z.string(), z.number()).Declare(owner))
    ).to_equal(type<Record<string, number>>)
    expect(
        zs_member_shape_of(
            ZsIndexer.create(z.enum(["a", "b"]), z.boolean()).Declare(owner)
        )
    ).to_equal(type<Record<"a" | "b", boolean>>)
})
