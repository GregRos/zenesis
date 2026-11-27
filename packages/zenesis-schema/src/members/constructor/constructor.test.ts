import { ZsConstructor, ZsMemberKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of, owner } from "@testing"

const scope = owner()
const args = z.tuple([z.string(), z.number().optional()])

it("creates a constructor with a parameter tuple", () => {
    const member = ZsConstructor.create(args).Declare(scope)
    expect(member).toBeInstanceOf(ZsConstructor)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.Constructor,
        args
    })
})

declare.it("does not add constructor arguments to the instance shape", expect => {
    const builder = ZsConstructor.create(args)
    expect(zs_member_shape_of(builder.Declare(scope))).to_equal(type<{}>)
    expect(zs_member_shape_of(builder.access("private").Declare(scope))).to_equal(type<{}>)
})
