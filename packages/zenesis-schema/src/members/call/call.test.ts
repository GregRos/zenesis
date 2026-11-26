import { REGISTER, ZsCall, ZsFunction, ZsMemberKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of } from "../../../test/d-helpers.js"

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
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.CallSignature,
        overloads: signatures
    })
})

declare.it("infers single and overloaded callable contributions", expect => {
    expect(zs_member_shape_of(ZsCall.create([text]).Declare(owner))).to_equal(
        type<(value: string) => number>
    )
    expect(zs_member_shape_of(ZsCall.create([text, number]).Declare(owner))).to_equal(
        type<((value: string) => number) & ((value: number) => string)>
    )
})
