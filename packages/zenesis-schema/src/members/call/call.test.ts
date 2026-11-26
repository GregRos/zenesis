import { jest } from "@jest/globals"
import { OriginContextTracker } from "@lib/core/owners/owner-tracker"
import { REGISTER, ZsCall, ZsFunction, ZsInterface, ZsMemberKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of } from "../../_testing/dit-helpers.js"

const owner = { [REGISTER]: () => "0" }
const text = ZsFunction.create(z.string()).returns(z.number())
const number = ZsFunction.create(z.number()).returns(z.string())

it.each([
    ["single", [text]],
    ["overloaded", [text, number]]
] as const)("creates %s call signatures", (_label, overloads) => {
    const signatures = [...overloads]
    const member = ZsCall.create(signatures).Declare(owner)
    expect(member).toBeInstanceOf(ZsCall)
    expect(member).not.toBeInstanceOf(z.ZodType)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.CallSignature,
        overloads: signatures
    })
})

it("retains its explicit owner through modifiers when declared in another context", () => {
    const scope = { [REGISTER]: jest.fn(() => "0") }
    const other = { [REGISTER]: jest.fn(() => "1") }
    const builder = ZsCall.create([text], scope).add([text])
    expect(scope[REGISTER]).not.toHaveBeenCalled()
    OriginContextTracker.run(other, () => {
        expect(builder.Declare().def.owner).toBe(scope)
    })
    expect(scope[REGISTER]).toHaveBeenCalledTimes(1)
    expect(other[REGISTER]).not.toHaveBeenCalled()
})

it("appends overloads with add and stays a structural member rather than a schema", () => {
    const member = ZsCall.create([text], owner).add([number]).Declare()
    expect(member.def.overloads).toEqual([text, number])
    expect(member).not.toHaveProperty("parse")
    expect(member.def).not.toHaveProperty("member")
})

it("gets an ID from its kind and its position in the body", () => {
    const contract = ZsInterface.create(function* () {
        yield this.property(z.string()).Declare("name")
        yield this.call([text]).Declare()
    }).Declare("Contract", owner)
    expect([...contract.members].map(member => member.id)).toEqual([
        "0.name",
        `${ZsMemberKind.CallSignature}_1`
    ])
})

declare.it("infers single and overloaded callable contributions", expect => {
    expect(zs_member_shape_of(ZsCall.create([text]).Declare(owner))).to_equal(
        type<(value: string) => number>
    )
    expect(zs_member_shape_of(ZsCall.create([text, number]).Declare(owner))).to_equal(
        type<((value: string) => number) & ((value: number) => string)>
    )
})
