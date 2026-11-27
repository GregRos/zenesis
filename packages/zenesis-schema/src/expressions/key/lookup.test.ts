import { ZsLookup, ZsTypeKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "@testing"

const target = z.object({ name: z.string(), count: z.number() })
const key = z.literal("name")
const lookup = ZsLookup.create(target, key)

it("creates an indexed access linked to its target and key", () => {
    expect(lookup).toBeInstanceOf(ZsLookup)
    expect(lookup.def).toMatchObject({
        zsType: ZsTypeKind.ZsLookup,
        target,
        key
    })
})

declare.it("infers single and union indexed accesses", expect => {
    expect(zs_type_of(lookup)).to_equal(type<string>)
    const count = ZsLookup.create(target, z.literal("count"))
    expect(zs_type_of(count)).to_equal(type<number>)
    const either = ZsLookup.create(target, z.enum(["name", "count"]))
    expect(zs_type_of(either)).to_equal(type<string | number>)
    // @ts-expect-error Indexed keys must belong to the target.
    ZsLookup.create(target, z.literal("missing"))
})
