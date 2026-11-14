import {
    ZsMemberBody,
    ZsDeclMethod,
    ZsFunction,
    ZsInterface,
    ZsMemberKind
} from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of, zs_type_of } from "../../d-helpers.js"

const text = ZsFunction.create(z.string()).returns(z.number())
const number = ZsFunction.create(z.number()).returns(z.string())
const method = ZsDeclMethod.create("run", [text])
const contract = ZsInterface.create(
    "Runnable",
    ZsMemberBody.create(() => [method])
)

it.each([
    ["single", [text]],
    ["overloaded", [text, number]]
] as const)("creates a %s method", (_label, overloads) => {
    const signatures = [...overloads]
    const member = ZsDeclMethod.create("run", signatures)
    expect(member).toBeInstanceOf(ZsDeclMethod)
    expect(member).toMatchObject({
        name: "run",
        def: {
            zsType: ZsMemberKind.Method,
            name: "run",
            overloads: signatures
        }
    })
})

it.each([[text], [text, number]])(
    "mutates access without replacing signatures %p",
    (...overloads) => {
        const member = ZsDeclMethod.create("run", overloads)
        const definition = member.def
        const body = ZsMemberBody.create(() => [member])
        expect(member.access("protected")).toBe(member)
        expect(member.def).toBe(definition)
        expect(member.def).toMatchObject({ access: "protected", overloads })
        expect(member.access("private")).toBe(member)
        expect([...body.declarations][0]).toMatchObject({
            def: { access: "private", overloads }
        })
    }
)

it("validates a single method and its invocation as the only interface member", () => {
    const parsed = contract.parse({ run: (value: string) => value.length })
    expect(parsed.run("hello")).toBe(5)
    expect(() => Reflect.apply(parsed.run, undefined, [1])).toThrow()
    expect(contract.safeParse({})).toMatchObject({ success: false })
    expect(contract.safeParse({ run: 1 })).toMatchObject({ success: false })
})

declare.it("infers single and overloaded method contributions", expect => {
    expect(zs_member_shape_of(method)).to_equal(
        type<{ run: (value: string) => number }>
    )
    expect(zs_member_shape_of(method.access("private"))).to_equal(
        type<{ run: (value: string) => number }>
    )
    expect(zs_type_of(contract)).to_equal(
        type<{ run: (value: string) => number }>
    )
    const overloaded = ZsDeclMethod.create("run", [text, number])
    expect(zs_member_shape_of(overloaded)).to_equal(
        type<{
            run: ((value: string) => number) & ((value: number) => string)
        }>
    )
    expect(
        zs_type_of(
            ZsInterface.create(
                "Overloaded",
                ZsMemberBody.create(() => [overloaded])
            )
        )
    ).to_equal(
        type<{
            run: ((value: string) => number) & ((value: number) => string)
        }>
    )
})
