import { ZsCall, ZsFunction, ZsMemberKind, ZsProperty } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of, owner } from "@testing"

const scope = owner()
const text = ZsFunction.create(z.string()).returns(z.number())
const number = ZsFunction.create(z.number()).returns(z.string())

it.each([
    ["single", [text]],
    ["overloaded", [text, number]]
] as const)("creates %s call signatures", (_label, overloads) => {
    const signatures = [...overloads]
    const member = ZsCall.create(signatures).Declare(scope)
    expect(member).toBeInstanceOf(ZsCall)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.CallSignature,
        overloads: signatures
    })
})

declare.it("infers single and overloaded callable contributions", expect => {
    expect(zs_member_shape_of(ZsCall.create([text]).Declare(scope))).to_equal(
        type<(value: string) => number>
    )
    expect(zs_member_shape_of(ZsCall.create([text, number]).Declare(scope))).to_equal(
        type<((value: string) => number) & ((value: number) => string)>
    )
})

declare.it("has the CallSignature zsType", expect => {
    const member = ZsCall.create([text]).Declare(scope)
    expect(type<typeof member.def.zsType>).to_equal(type<ZsMemberKind.CallSignature>)
})

declare.it("cannot be used as a property type", () => {
    // @ts-expect-error Call signatures are members, not property schemas.
    ZsProperty.create(ZsCall.create([text]).Declare(scope), scope)
})
