import { ZsKeyof, ZsTypeKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../../test/d-helpers.js"

const target = z.object({ name: z.string(), count: z.number() })
const keys = ZsKeyof.create(target)

it("creates a keyof expression linked to its target", () => {
    expect(keys).toBeInstanceOf(ZsKeyof)
    expect(keys).toMatchObject({
        of: target,
        def: { type: "custom", zsType: ZsTypeKind.ZsKeyof, of: target }
    })
})

it("parses keys using the runtime PropertyKey approximation", () => {
    expect(keys.parse("name")).toBe("name")
    const numericKeys = ZsKeyof.create(z.record(z.number(), z.string()))
    expect(numericKeys.parse(1)).toBe(1)
    expect(keys.safeParse(false)).toMatchObject({ success: false })
})

it("works inside native Zod objects", () => {
    const schema = z.object({ key: keys })
    expect(schema.parse({ key: "count" })).toEqual({ key: "count" })
    expect(schema.safeParse({ key: null })).toMatchObject({ success: false })
})

declare.it("infers target keys and native embedding", expect => {
    expect(zs_type_of(keys)).to_equal(type<"name" | "count">)
    expect(zs_type_of(z.object({ key: keys }))).to_equal(
        type<{ key: "name" | "count" }>
    )
    const numericKeys = ZsKeyof.create(z.record(z.number(), z.string()))
    expect(zs_type_of(numericKeys)).to_equal(type<number>)
})
