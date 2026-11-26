import { jest } from "@jest/globals"
import { OriginContextTracker } from "@lib/core/owners/owner-tracker"
import {
    REGISTER,
    ZsConstruct,
    ZsFunction,
    ZsGenericFunction,
    ZsInterface,
    ZsMemberKind,
    ZsTypeVar
} from "@lib"
import type { $Get_MemberShape } from "@lib/core/bases/constraints.js"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of } from "../../_testing/dit-helpers.js"

const owner = { [REGISTER]: () => "0" }
const text = ZsFunction.create(z.string()).returns(z.object({ name: z.string() }))
const number = ZsFunction.create(z.number()).returns(z.object({ id: z.number() }))

it.each([
    ["single", [text]],
    ["overloaded", [text, number]]
] as const)("creates %s construct signatures", (_label, overloads) => {
    const signatures = [...overloads]
    const member = ZsConstruct.create(signatures).Declare(owner)
    expect(member).toBeInstanceOf(ZsConstruct)
    expect(member).not.toBeInstanceOf(z.ZodType)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.ConstructSignature,
        overloads: signatures
    })
})

it("retains its explicit owner through modifiers when declared in another context", () => {
    const scope = { [REGISTER]: jest.fn(() => "0") }
    const other = { [REGISTER]: jest.fn(() => "1") }
    const builder = ZsConstruct.create([text], scope).describe("construct")
    expect(scope[REGISTER]).not.toHaveBeenCalled()
    OriginContextTracker.run(other, () => {
        expect(builder.Declare().def.owner).toBe(scope)
    })
    expect(scope[REGISTER]).toHaveBeenCalledTimes(1)
    expect(other[REGISTER]).not.toHaveBeenCalled()
})

it("gets an ID from its kind and its position in the body", () => {
    const contract = ZsInterface.create(function* () {
        yield this.property(z.string()).Declare("name")
        yield this.construct([text]).Declare()
    }).Declare("Contract", owner)
    expect([...contract.members].map(member => member.id)).toEqual([
        "0.name",
        `${ZsMemberKind.ConstructSignature}_1`
    ])
})

declare.it("infers a construct signature from a function schema", expect => {
    const member = ZsConstruct.create([text]).Declare(owner)
    expect(zs_member_shape_of(member)).to_equal(type<new (value: string) => { name: string }>)
})

declare.it("preserves construct overloads and their declared order", expect => {
    type TextConstructor = new (value: string) => { name: string }
    type NumberConstructor = new (value: number) => { id: number }
    const member = ZsConstruct.create([text, number]).Declare(owner)
    expect(zs_member_shape_of(member)).to_equal(type<TextConstructor & NumberConstructor>)
    type Shape = $Get_MemberShape<typeof member>
    expect(type<ConstructorParameters<Shape>>).to_equal(type<[number]>)
    expect(type<InstanceType<Shape>>).to_equal(type<{ id: number }>)

    const reversed = ZsConstruct.create([number, text]).Declare(owner)
    expect(zs_member_shape_of(reversed)).to_equal(type<NumberConstructor & TextConstructor>)
    type ReversedShape = $Get_MemberShape<typeof reversed>
    expect(type<ConstructorParameters<ReversedShape>>).to_equal(type<[string]>)
    expect(type<InstanceType<ReversedShape>>).to_equal(type<{ name: string }>)
})

declare.it("infers construct overloads supplied as a non-tuple array", expect => {
    const overloads = [text, number]
    const member = ZsConstruct.create(overloads).Declare(owner)
    expect(zs_member_shape_of(member)).to_equal(
        type<(new (value: string) => { name: string }) & (new (value: number) => { id: number })>
    )
})

declare.it("preserves generic constraints and optional/rest parameters", expect => {
    const variable = ZsTypeVar.create("T").extends(z.string())
    const fn = ZsFunction.create(variable.arg, z.number().optional())
        .rest(z.boolean())
        .returns(z.object({ value: variable.arg }))
    const generic = ZsGenericFunction.create([variable], fn)
    expect(zs_member_shape_of(ZsConstruct.create([generic]).Declare(owner))).to_equal(
        type<new (value: string, count?: number, ...flags: boolean[]) => { value: string }>
    )
})
