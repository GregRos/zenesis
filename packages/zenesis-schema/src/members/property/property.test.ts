import { jest } from "@jest/globals"
import { OriginContextTracker } from "@lib/core/owners/owner-tracker"
import { REGISTER, ZsClass, ZsInterface, ZsMemberKind, ZsProperty } from "@lib"
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of, zs_type_of } from "../../../test/d-helpers.js"

const owner = { [REGISTER]: () => "0" }
const value = z.string()
const property = ZsProperty.create(value).Declare("name", owner)
const contract = ZsInterface.create(function* () {
    yield this.property(value).Declare("name")
}).Declare("Named", owner)

it("creates a named property with its schema", () => {
    expect(property).toBeInstanceOf(ZsProperty)
    expect(property).not.toBeInstanceOf(z.ZodType)
    expect(property).toMatchObject({
        def: {
            zsType: ZsMemberKind.Property,
            name: "name",
            type: value
        }
    })
})

it("applies access to the declared property and the member stored in a body", () => {
    const builder = ZsProperty.create(value)
    expect(builder.access("protected").Declare("name", owner).def).toMatchObject({
        type: value,
        access: "protected"
    })
    const named = ZsInterface.create(() => [
        builder.access("private").Declare("name")
    ]).Declare("Named", owner)
    expect([...named.members][0]).toMatchObject({
        def: { access: "private" }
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
    }).Declare("MaybeNamed", owner)
    expect(optional.parse({})).toEqual({})
    expect(optional.parse({ optional: "Ada", exact: "Lovelace" })).toEqual({
        optional: "Ada",
        exact: "Lovelace"
    })
    expect(optional.safeParse({ optional: 1 })).toMatchObject({ success: false })
    expect(optional.safeParse({ optional: undefined })).toMatchObject({ success: true })
    expect(optional.safeParse({ exact: undefined })).toMatchObject({ success: false })
})

it("retains its explicit owner through modifiers when declared in another context", () => {
    const scope = { [REGISTER]: jest.fn(() => "0") }
    const other = { [REGISTER]: jest.fn(() => "1") }
    const builder = ZsProperty.create(value, scope).readonly().optional()
    expect(scope[REGISTER]).not.toHaveBeenCalled()
    OriginContextTracker.run(other, () => {
        expect(builder.Declare("value").def.owner).toBe(scope)
    })
    expect(scope[REGISTER]).toHaveBeenCalledTimes(1)
    expect(other[REGISTER]).not.toHaveBeenCalled()
})

it("uses the ambient owner when none is given and an explicit Declare owner over the builder's", () => {
    const scope = { [REGISTER]: () => "0" }
    const other = { [REGISTER]: () => "1" }
    OriginContextTracker.run(other, () => {
        expect(ZsProperty.create(value).Declare("ambient").def.owner).toBe(other)
        expect(ZsProperty.create(value, scope).Declare("override", other).def.owner).toBe(other)
    })
})

it("returns a new builder from access and keeps optional readonly schemas optional in a class body", () => {
    const schema = z.number().optional().readonly()
    const builder = ZsProperty.create(schema)
    const changed = builder.access("protected")
    const declaration = ZsClass.create(function* () {
        yield changed.Declare("age")
    }, owner).Declare("Person")
    const [member] = declaration.members
    expect(changed).not.toBe(builder)
    expect(member.def).toMatchObject({ access: "protected", type: schema })
    expect(declaration.body.resolveValidator().safeParse({})).toMatchObject({ success: true })
})

declare.it(
    "infers property contributions and lone-member interfaces",
    expect => {
        expect(zs_member_shape_of(property)).to_equal(type<{ name: string }>)
        expect(
            zs_member_shape_of(
                ZsProperty.create(value).access("private").Declare("name", owner)
            )
        ).to_equal(type<{ name: string }>)
        expect(zs_type_of(contract)).to_equal(type<{ name: string }>)
        const optional = ZsProperty.create(value).optional().Declare("name", owner)
        expect(zs_member_shape_of(optional)).to_equal(type<{ name?: string }>)
        expect(
            zs_member_shape_of(ZsProperty.create(value.optional()).Declare("name", owner))
        ).to_equal(type<{ name?: string | undefined }>)
        expect(
            zs_member_shape_of(ZsProperty.create(value.exactOptional()).Declare("name", owner))
        ).to_equal(type<{ name?: string }>)
        expect(
            zs_member_shape_of(ZsProperty.create(value.default("Ada")).Declare("name", owner))
        ).to_equal(type<{ name: string }>)
        expect(
            zs_type_of(
                ZsInterface.create(function* () {
                    yield this.property(value).optional().Declare("name")
                }).Declare("MaybeNamed", owner)
            )
        ).to_equal(type<{ name?: string }>)
        expect(
            zs_type_of(
                ZsInterface.create(function* () {
                    yield this.property(value.optional()).Declare("name")
                }).Declare("SchemaOptional", owner)
            )
        ).to_equal(type<{ name?: string | undefined }>)
        expect(
            zs_type_of(
                ZsInterface.create(function* () {
                    yield this.property(value.exactOptional()).Declare("name")
                }).Declare("ExactOptional", owner)
            )
        ).to_equal(type<{ name?: string }>)
    }
)

declare.it("preserves readonly object types through optional and private modifiers", expect => {
    const member = ZsProperty.create(z.object({ id: z.number() }).readonly())
        .optional()
        .access("private")
        .Declare("value", owner)
    expect(type_of(member.def.zsType)).to_equal(type<ZsMemberKind.Property>)
    expect(zs_member_shape_of(member)).to_equal(type<{ value?: { readonly id: number } }>)
})
