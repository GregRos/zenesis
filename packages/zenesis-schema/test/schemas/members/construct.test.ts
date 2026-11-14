import {
    ZsConstruct,
    ZsFunction,
    ZsGenericFunction,
    ZsMemberKind,
    ZsTypeVar
} from "@lib"
import type { ZsMemberShapeOf } from "@lib/members/common"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of } from "../../d-helpers.js"

const text = ZsFunction.create(z.string()).returns(
    z.object({ name: z.string() })
)
const number = ZsFunction.create(z.number()).returns(
    z.object({ id: z.number() })
)

it.each([
    ["single", [text]],
    ["overloaded", [text, number]]
] as const)("creates %s construct signatures", (_label, overloads) => {
    const signatures = [...overloads]
    const member = ZsConstruct.create(signatures)
    expect(member).toBeInstanceOf(ZsConstruct)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.ConstructSignature,
        overloads: signatures
    })
})

declare.it("infers a construct signature from a function schema", expect => {
    const member = ZsConstruct.create([text])
    expect(zs_member_shape_of(member)).to_equal(
        type<new (value: string) => { name: string }>
    )
})

declare.it("preserves construct overloads and their declared order", expect => {
    type TextConstructor = new (value: string) => { name: string }
    type NumberConstructor = new (value: number) => { id: number }
    const member = ZsConstruct.create([text, number])
    expect(zs_member_shape_of(member)).to_equal(
        type<TextConstructor & NumberConstructor>
    )
    type Shape = ZsMemberShapeOf<typeof member>
    expect(type<ConstructorParameters<Shape>>).to_equal(type<[number]>)
    expect(type<InstanceType<Shape>>).to_equal(type<{ id: number }>)

    const reversed = ZsConstruct.create([number, text])
    expect(zs_member_shape_of(reversed)).to_equal(
        type<NumberConstructor & TextConstructor>
    )
    type ReversedShape = ZsMemberShapeOf<typeof reversed>
    expect(type<ConstructorParameters<ReversedShape>>).to_equal(type<[string]>)
    expect(type<InstanceType<ReversedShape>>).to_equal(type<{ name: string }>)
})

declare.it(
    "infers construct overloads supplied as a non-tuple array",
    expect => {
        const overloads = [text, number]
        const member = ZsConstruct.create(overloads)
        expect(zs_member_shape_of(member)).to_equal(
            type<
                (new (value: string) => { name: string }) &
                    (new (value: number) => { id: number })
            >
        )
    }
)

declare.it(
    "preserves generic constraints and optional/rest parameters",
    expect => {
        const variable = ZsTypeVar.create("T").extends(z.string())
        const fn = ZsFunction.create(variable.arg, z.number().optional())
            .rest(z.boolean())
            .returns(z.object({ value: variable.arg }))
        const generic = ZsGenericFunction.create([variable], fn)
        expect(zs_member_shape_of(ZsConstruct.create([generic]))).to_equal(
            type<
                new (
                    value: string,
                    count?: number,
                    ...flags: boolean[]
                ) => { value: string }
            >
        )
    }
)
