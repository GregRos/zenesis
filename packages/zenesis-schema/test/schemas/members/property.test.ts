import { ZsMemberBody, ZsDeclProperty, ZsInterface, ZsMemberKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of, zs_type_of } from "../../d-helpers.js"

const value = z.string()
const property = ZsDeclProperty.create("name", value)
const contract = ZsInterface.create(
    "Named",
    ZsMemberBody.create(() => [property])
)

it("creates a named property with its schema", () => {
    expect(property).toBeInstanceOf(ZsDeclProperty)
    expect(property).toMatchObject({
        name: "name",
        def: {
            zsType: ZsMemberKind.Property,
            name: "name",
            innerType: value
        }
    })
})

it("mutates access in place, including the member already stored in a body", () => {
    const member = ZsDeclProperty.create("name", value)
    const definition = member.def
    const body = ZsMemberBody.create(() => [member])
    expect(member.access("protected")).toBe(member)
    expect([...body.declarations]).toEqual([member])
    expect(member.def).toBe(definition)
    expect(member.def).toMatchObject({
        innerType: value,
        access: "protected"
    })
    expect(member.access("private")).toBe(member)
    expect([...body.declarations][0]).toMatchObject({
        def: { access: "private" }
    })
})

it("validates a required property as the only interface member", () => {
    expect(contract.parse({ name: "Ada" })).toEqual({ name: "Ada" })
    expect(contract.safeParse({})).toMatchObject({ success: false })
    expect(contract.safeParse({ name: 1 })).toMatchObject({ success: false })
})

it("preserves optional property validation", () => {
    const optional = ZsInterface.create(
        "MaybeNamed",
        ZsMemberBody.create(() => [
            ZsDeclProperty.create("name", value.optional())
        ])
    )
    expect(optional.parse({})).toEqual({})
    expect(optional.parse({ name: "Ada" })).toEqual({ name: "Ada" })
    expect(optional.safeParse({ name: 1 })).toMatchObject({ success: false })
})

declare.it(
    "infers property contributions and lone-member interfaces",
    expect => {
        expect(zs_member_shape_of(property)).to_equal(type<{ name: string }>)
        expect(zs_member_shape_of(property.access("private"))).to_equal(
            type<{ name: string }>
        )
        expect(zs_type_of(contract)).to_equal(type<{ name: string }>)
        const optional = ZsDeclProperty.create("name", value.optional())
        expect(zs_member_shape_of(optional)).to_equal(type<{ name?: string }>)
        expect(
            zs_type_of(
                ZsInterface.create(
                    "MaybeNamed",
                    ZsMemberBody.create(() => [optional])
                )
            )
        ).to_equal(type<{ name?: string }>)
    }
)
