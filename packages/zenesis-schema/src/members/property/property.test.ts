import { ZsClass, ZsInterface, ZsMemberKind, ZsProperty } from "@lib"
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of, zs_type_of, owner } from "@testing"

const scope = owner()
const value = z.string()
const property = ZsProperty.create(value).Declare("name", scope)
const contract = ZsInterface.create(function* () {
    yield this.property(value).Declare("name")
}).Declare("Named", scope)

it("creates a named property with its schema", () => {
    expect(property).toBeInstanceOf(ZsProperty)
    expect(property).toMatchObject({
        def: {
            zsType: ZsMemberKind.Property,
            name: "name",
            type: value
        }
    })
})

it("validates a required property as the only interface member", () => {
    expect(contract.parse({ name: "Ada" })).toEqual({ name: "Ada" })
    expect(contract.safeParse({})).toMatchObject({ success: false })
    expect(contract.safeParse({ name: 1 })).toMatchObject({ success: false })
})

it("preserves optional property validation", () => {
    const optional = ZsInterface.create(function* () {
        yield this.property(value.optional()).Declare("optional")
        yield this.property(value.exactOptional()).Declare("exact")
    }).Declare("MaybeNamed", scope)
    expect(optional.parse({})).toEqual({})
    expect(optional.parse({ optional: "Ada", exact: "Lovelace" })).toEqual({
        optional: "Ada",
        exact: "Lovelace"
    })
    expect(optional.safeParse({ optional: 1 })).toMatchObject({ success: false })
    expect(optional.safeParse({ optional: undefined })).toMatchObject({ success: true })
    expect(optional.safeParse({ exact: undefined })).toMatchObject({ success: false })
})

it("keeps optional readonly properties optional in a class body", () => {
    const schema = z.number().optional().readonly()
    const declaration = ZsClass.create(function* () {
        yield ZsProperty.create(schema).access("protected").Declare("age")
    }, scope).Declare("Person")
    const [member] = declaration.members
    expect(member.def).toMatchObject({ access: "protected", type: schema })
    expect(declaration.body.resolveValidator().safeParse({})).toMatchObject({ success: true })
})

declare.it("infers property contributions and lone-member interfaces", expect => {
    expect(zs_member_shape_of(property)).to_equal(type<{ name: string }>)
    expect(
        zs_member_shape_of(ZsProperty.create(value).access("private").Declare("name", scope))
    ).to_equal(type<{ name: string }>)
    expect(zs_type_of(contract)).to_equal(type<{ name: string }>)
    const optional = ZsProperty.create(value).optional().Declare("name", scope)
    expect(zs_member_shape_of(optional)).to_equal(type<{ name?: string }>)
    expect(zs_member_shape_of(ZsProperty.create(value.optional()).Declare("name", scope))).to_equal(
        type<{ name?: string | undefined }>
    )
    expect(
        zs_member_shape_of(ZsProperty.create(value.exactOptional()).Declare("name", scope))
    ).to_equal(type<{ name?: string }>)
    expect(
        zs_member_shape_of(ZsProperty.create(value.default("Ada")).Declare("name", scope))
    ).to_equal(type<{ name: string }>)
})

declare.it("preserves readonly object types through optional and private modifiers", expect => {
    const member = ZsProperty.create(z.object({ id: z.number() }).readonly())
        .optional()
        .access("private")
        .Declare("value", scope)
    expect(type_of(member.def.zsType)).to_equal(type<ZsMemberKind.Property>)
    expect(zs_member_shape_of(member)).to_equal(type<{ value?: { readonly id: number } }>)
})
