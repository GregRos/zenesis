import { ZsMappedKeyRef, ZsTypeKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../_testing/dit-helpers.js"

const source = z.enum(["name", "count"])
const key = ZsMappedKeyRef.create("K", source)

it("creates a mapped key reference with its source schema", () => {
    expect(key).toBeInstanceOf(ZsMappedKeyRef)
    expect(key).toMatchObject({
        name: "K",
        def: {
            type: "custom",
            zsType: ZsTypeKind.ZsMappingKeyRef,
            name: "K",
            in: source
        }
    })
})

it("validates mapped keys against their source", () => {
    expect(key.parse("name")).toBe("name")
    expect(key.parse("count")).toBe("count")
    expect(key.safeParse("missing")).toMatchObject({ success: false })
})

it("validates mapped keys inside native Zod arrays", () => {
    const schema = z.array(key)
    expect(schema.parse(["name", "count"])).toEqual(["name", "count"])
    expect(schema.safeParse([1])).toMatchObject({ success: false })
})

// Unlike every other node, a mapped key reference's ID is the bare counter value, a number.
it("gets a numeric ID from the global counter", () => {
    expect(typeof key.id).toBe("number")
    expect(Number.isInteger(key.id)).toBe(true)
    expect(ZsMappedKeyRef.create("K", source).id).not.toBe(key.id)
})

declare.it("infers mapped keys and native embedding", expect => {
    expect(zs_type_of(key)).to_equal(type<"name" | "count">)
    expect(zs_type_of(z.array(key))).to_equal(type<("name" | "count")[]>)
    expect(zs_type_of(ZsMappedKeyRef.create("N", z.literal(42)))).to_equal(type<42>)
})
