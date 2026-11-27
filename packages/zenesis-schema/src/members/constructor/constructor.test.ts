import { REGISTER, ZsConstructor, ZsMemberKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of } from "../../_testing/dit-helpers.js"

const owner = { [REGISTER]: () => "0" }
const args = z.tuple([z.string(), z.number().optional()])

it("creates a constructor with a parameter tuple", () => {
    const member = ZsConstructor.create(args).Declare(owner)
    expect(member).toBeInstanceOf(ZsConstructor)
    expect(member).not.toBeInstanceOf(z.ZodType)
    expect(member.def).toMatchObject({
        zsType: ZsMemberKind.Constructor,
        args
    })
})

it("applies access to the declared constructor while retaining its arguments", () => {
    const builder = ZsConstructor.create(args)
    expect(builder.access("protected").Declare(owner).def).toMatchObject({
        args,
        access: "protected"
    })
    expect(builder.access("private").Declare(owner).def).toMatchObject({
        args,
        access: "private"
    })
    expect(builder.Declare(owner).def).toMatchObject({ args, access: "" })
})

declare.it("does not add constructor arguments to the instance shape", expect => {
    const builder = ZsConstructor.create(args)
    expect(zs_member_shape_of(builder.Declare(owner))).to_equal(type<{}>)
    expect(zs_member_shape_of(builder.access("private").Declare(owner))).to_equal(type<{}>)
})
