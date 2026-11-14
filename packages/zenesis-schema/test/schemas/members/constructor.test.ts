import { ZsMemberBody, ZsConstructor, ZsMemberKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of } from "../../d-helpers.js"

const args = z.tuple([z.string(), z.number().optional()])

it("creates a constructor with a parameter tuple", () => {
    const member = ZsConstructor.create(args)
    expect(member).toBeInstanceOf(ZsConstructor)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.Constructor,
        args
    })
})

it("mutates access in place while retaining its arguments", () => {
    const member = ZsConstructor.create(args)
    const definition = member.def
    const body = ZsMemberBody.create(() => [member])
    expect(member.access("protected")).toBe(member)
    expect(member.def).toBe(definition)
    expect(member.def).toMatchObject({ args, access: "protected" })
    expect(member.access("private")).toBe(member)
    expect([...body.declarations][0]).toMatchObject({
        def: { args, access: "private" }
    })
})

declare.it(
    "does not add constructor arguments to the instance shape",
    expect => {
        const member = ZsConstructor.create(args)
        expect(zs_member_shape_of(member)).to_equal(type<{}>)
        expect(zs_member_shape_of(member.access("private"))).to_equal(type<{}>)
    }
)
