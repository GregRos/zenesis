import { jest } from "@jest/globals"
import { ZsMapped, ZsMappedKeyRef, ZsTypeKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../_testing/dit-helpers.js"

const keys = z.enum(["a", "b"])
const value = z.number()
const mapped = ZsMapped.create("K")
    .in(keys)
    .to(() => value)

it("creates a mapped expression and supplies its key reference to callbacks", () => {
    expect(mapped).toBeInstanceOf(ZsMapped)
    expect(mapped.def).toMatchObject({
        type: "custom",
        zsType: ZsTypeKind.ZsMapped,
        var: { name: "K", def: { in: keys } },
        value,
        modifiers: { readonly: null, optional: null }
    })
    expect(mapped.def.keyType).toBe(mapped.def.var)
    const callback = jest.fn((key: ZsMappedKeyRef<typeof keys>) => key)
    const identity = ZsMapped.create("K").in(keys).to(callback)
    expect(callback).toHaveBeenCalledWith(identity.def.var)
    expect(identity.def.var).toBeInstanceOf(ZsMappedKeyRef)
})

it("replaces keys and values without changing the source", () => {
    const remapped = mapped.as(() => z.literal("result"))
    const changed = remapped.to(() => z.string())
    expect(changed.def).toMatchObject({
        var: mapped.def.var,
        keyType: expect.any(z.ZodLiteral),
        value: expect.any(z.ZodString)
    })
    expect(changed.parse({ result: "done" })).toEqual({ result: "done" })
    expect(changed.safeParse({ result: 1 })).toMatchObject({ success: false })
    expect(mapped.def).toMatchObject({
        keyType: mapped.def.var,
        value
    })
})

it("evaluates key remapping once", () => {
    const remap = jest.fn(() => z.literal("result"))
    const changed = mapped.as(remap)
    expect(remap).toHaveBeenCalledTimes(1)
    expect(changed.parse({ result: 1 })).toEqual({ result: 1 })
})

it("modifies records immutably and retains modifiers when replacing keys and values", () => {
    const readonly = mapped.modify("readonly", "normal")
    const optional = readonly.modify("optional", "+")
    const remapped = optional.as(() => z.literal("result")).to(() => z.string())
    const reset = remapped.modify("readonly", "-").modify("optional", null)

    expect(mapped.def.modifiers).toEqual({ readonly: null, optional: null })
    expect(readonly.def.modifiers).toEqual({
        readonly: "normal",
        optional: null
    })
    expect(optional.def.modifiers).toEqual({
        readonly: "normal",
        optional: "+"
    })
    expect(remapped.def.modifiers).toEqual(optional.def.modifiers)
    expect(reset.def.modifiers).toEqual({ readonly: "-", optional: null })
    expect(remapped.parse({ result: "done" })).toEqual({ result: "done" })
    expect(remapped.safeParse({})).toMatchObject({ success: false })
})

it("validates exhaustive records, including inside native Zod arrays", () => {
    expect(mapped.parse({ a: 1, b: 2 })).toEqual({ a: 1, b: 2 })
    expect(mapped.safeParse({ a: 1 })).toMatchObject({ success: false })
    expect(mapped.safeParse({ a: 1, b: "wrong" })).toMatchObject({
        success: false
    })
    const schema = z.array(mapped)
    expect(schema.parse([{ a: 1, b: 2 }])).toEqual([{ a: 1, b: 2 }])
    expect(schema.safeParse([{ a: 1 }])).toMatchObject({ success: false })
})

declare.it("infers mapped keys, values, and embedding", expect => {
    expect(zs_type_of(mapped)).to_equal(type<Record<"a" | "b", number>>)
    const remapped = mapped.as(() => z.literal("result"))
    expect(zs_type_of(remapped)).to_equal(type<{ result: number }>)
    const changed = remapped.to(() => z.string())
    expect(zs_type_of(changed)).to_equal(type<{ result: string }>)
    expect(zs_type_of(z.array(changed))).to_equal(type<{ result: string }[]>)
    const identity = ZsMapped.create("K")
        .in(keys)
        .to(key => key)
    expect(zs_type_of(identity)).to_equal(type<Record<"a" | "b", "a" | "b">>)
    const modified = mapped.modify("readonly", "normal").modify("optional", "+")
    expect(zs_type_of(modified)).to_equal(type<Record<"a" | "b", number>>)
})
