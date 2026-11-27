import { ZsIf, ZsTypeKind } from "@lib"
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "@testing"

const subject = z.string()
const constraint = z.string()
const yes = z.boolean()
const no = z.number()
const conditional = ZsIf.create(subject)
    .extends(() => constraint)
    .true(() => yes)
    .false(no)

it("creates a conditional with its subject, constraint, and branches", () => {
    expect(conditional).toBeInstanceOf(ZsIf)
    expect(conditional.def).toMatchObject({
        zsType: ZsTypeKind.ZsIf,
        subject,
        extends: constraint,
        true: yes,
        false: no
    })
})

it("replaces each builder field without mutating the original", () => {
    const changed = conditional
        .extends(() => z.number())
        .true(() => z.literal("yes"))
        .false(z.literal("no"))
    expect(changed.def).toMatchObject({
        subject,
        extends: expect.any(z.ZodNumber),
        true: expect.any(z.ZodLiteral),
        false: expect.any(z.ZodLiteral)
    })
    expect(changed.parse("yes")).toBe("yes")
    expect(changed.parse("no")).toBe("no")
    expect(changed.safeParse(true)).toMatchObject({ success: false })
    expect(conditional.def).toMatchObject({
        extends: constraint,
        true: yes,
        false: no
    })
})

it("validates the union of branches", () => {
    expect(conditional.parse(true)).toBe(true)
    expect(conditional.parse(4)).toBe(4)
    expect(conditional.safeParse("wrong")).toMatchObject({ success: false })
})

declare.it("infers branch replacements", expect => {
    expect(zs_type_of(conditional)).to_equal(type<boolean | number>)
    const constrained = conditional.extends(() => z.number())
    expect(type_of(constrained.def.extends)).to_equal(type<z.ZodNumber>)
    expect(zs_type_of(constrained)).to_equal(type<boolean | number>)
    const thenChanged = constrained.true(() => z.literal("yes"))
    expect(zs_type_of(thenChanged)).to_equal(type<"yes" | number>)
    const elseChanged = thenChanged.false(z.literal("no"))
    expect(zs_type_of(elseChanged)).to_equal(type<"yes" | "no">)
})

declare.it("infers conditional branches and their replacements", expect => {
    const subject = ZsIf.create(z.string())
    const constrained = subject.extends(() => z.null())
    const thenBranch = constrained.true(() => z.boolean())
    const conditional = thenBranch.false(z.number())
    expect(zs_type_of(conditional)).to_equal(type<boolean | number>)

    expect(zs_type_of(conditional.false(z.string()))).to_equal(type<boolean | string>)

    expect(zs_type_of(conditional.true(() => z.literal("matched")))).to_equal(
        type<"matched" | number>
    )

    expect(zs_type_of(conditional.extends(() => z.unknown()))).to_equal(type<boolean | number>)

    expect(zs_type_of(conditional)).to_equal(type<boolean | number>)
})
