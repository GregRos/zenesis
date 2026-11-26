import { jest } from "@jest/globals"
import { OriginContextTracker } from "@lib/core/owners/owner-tracker"
import { REGISTER, ZsConstructor, ZsMemberKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of } from "../../../test/d-helpers.js"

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

it("retains its explicit owner through modifiers when declared in another context", () => {
    const scope = { [REGISTER]: jest.fn(() => "0") }
    const other = { [REGISTER]: jest.fn(() => "1") }
    const builder = ZsConstructor.create(args, scope).access("private")
    expect(scope[REGISTER]).not.toHaveBeenCalled()
    OriginContextTracker.run(other, () => {
        expect(builder.Declare().def.owner).toBe(scope)
    })
    expect(scope[REGISTER]).toHaveBeenCalledTimes(1)
    expect(other[REGISTER]).not.toHaveBeenCalled()
})

declare.it(
    "does not add constructor arguments to the instance shape",
    expect => {
        const builder = ZsConstructor.create(args)
        expect(zs_member_shape_of(builder.Declare(owner))).to_equal(type<{}>)
        expect(
            zs_member_shape_of(builder.access("private").Declare(owner))
        ).to_equal(type<{}>)
    }
)
