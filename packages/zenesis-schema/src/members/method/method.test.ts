import { REGISTER, ZsFunction, ZsInterface, ZsMemberKind, ZsMethod } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of, zs_type_of } from "../../../test/d-helpers.js"

const owner = { [REGISTER]: () => "0" }
const text = ZsFunction.create(z.string()).returns(z.number())
const number = ZsFunction.create(z.number()).returns(z.string())
const method = ZsMethod.create([text]).Declare("run", owner)
const contract = ZsInterface.create(function* () {
    yield this.method([text]).Declare("run")
}).Declare("Runnable", owner)

it.each([
    ["single", [text]],
    ["overloaded", [text, number]]
] as const)("creates a %s method", (_label, overloads) => {
    const signatures = [...overloads]
    const member = ZsMethod.create(signatures).Declare("run", owner)
    expect(member).toBeInstanceOf(ZsMethod)
    expect(member).toMatchObject({
        def: {
            zsType: ZsMemberKind.Method,
            name: "run",
            overloads: signatures
        }
    })
})

it.each([[text], [text, number]])(
    "applies access without replacing signatures %p",
    (...overloads) => {
        const builder = ZsMethod.create(overloads)
        expect(builder.access("protected").Declare("run", owner).def).toMatchObject({
            access: "protected",
            overloads
        })
        expect(builder.access("private").Declare("run", owner).def).toMatchObject({
            access: "private",
            overloads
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
    expect(
        zs_member_shape_of(
            ZsMethod.create([text]).access("private").Declare("run", owner)
        )
    ).to_equal(type<{ run: (value: string) => number }>)
    expect(zs_type_of(contract)).to_equal(
        type<{ run: (value: string) => number }>
    )
    const overloaded = ZsMethod.create([text, number]).Declare("run", owner)
    expect(zs_member_shape_of(overloaded)).to_equal(
        type<{
            run: ((value: string) => number) & ((value: number) => string)
        }>
    )
    expect(
        zs_type_of(
            ZsInterface.create(function* () {
                yield this.method([text, number]).Declare("run")
            }).Declare("Overloaded", owner)
        )
    ).to_equal(
        type<{
            run: ((value: string) => number) & ((value: number) => string)
        }>
    )
})
