import { ZsMemberKind, ZsTypeArg, ZsTypeVar } from "@lib"
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../../test/d-helpers.js"

it("creates an unconstrained type variable and its linked argument", () => {
    const variable = ZsTypeVar.create("T")
    expect(variable).toBeInstanceOf(ZsTypeVar)
    expect(variable).toMatchObject({
        name: "T",
        def: {
            zsType: ZsMemberKind.TypeVar,
            name: "T",
            extends: expect.any(z.ZodUnknown),
            default: null,
            const: false,
            variance: ""
        }
    })
    expect(variable.arg).toBeInstanceOf(ZsTypeArg)
    expect(variable.arg.declaration).toBe(variable)
})

it("builds constraints and defaults without mutating earlier variants", () => {
    const original = ZsTypeVar.create("T")
    const constraint = z.string()
    const fallback = z.literal("fallback")
    const constrained = original.extends(constraint)
    const defaulted = constrained.default(fallback)
    const constant = defaulted.const(true)
    const covariant = constant.variance("out")

    expect(covariant.def).toMatchObject({
        extends: constraint,
        default: fallback,
        const: true,
        variance: "out"
    })
    expect(constrained.def).toMatchObject({
        extends: constraint,
        default: null,
        const: false,
        variance: ""
    })
    expect(original.def).toMatchObject({
        extends: expect.any(z.ZodUnknown),
        default: null,
        const: false,
        variance: ""
    })
    expect(covariant.const(false).default(null).def).toMatchObject({
        extends: constraint,
        default: null,
        const: false,
        variance: "out"
    })
    for (const variant of [
        original,
        constrained,
        defaulted,
        constant,
        covariant
    ]) {
        expect(variant.arg.declaration).toBe(variant)
        expect(variant.arg).toBe(variant.arg)
    }
})

it.each(["", "in", "out", "inout"] as const)(
    "replaces variance with %p",
    variance => {
        const original = ZsTypeVar.create("T")
        const changed = original.variance(variance)
        expect(changed).not.toBe(original)
        expect(changed.def).toMatchObject({ name: "T", variance })
        expect(original.def.variance).toBe("")
    }
)

declare.it(
    "infers constraints and preserves them through every modifier",
    expect => {
        const original = ZsTypeVar.create("T")
        expect(zs_type_of(original.arg)).to_equal(type<unknown>)
        const constrained = original.extends(z.string())
        expect(zs_type_of(constrained.arg)).to_equal(type<string>)
        const defaulted = constrained.default(z.literal("fallback"))
        expect(type_of(defaulted.def.default)).to_equal(
            type<z.ZodLiteral<"fallback">>
        )
        expect(zs_type_of(defaulted.arg)).to_equal(type<string>)
        const constant = defaulted.const(true)
        expect(zs_type_of(constant.arg)).to_equal(type<string>)
        const covariant = constant.variance("out")
        expect(zs_type_of(covariant.arg)).to_equal(type<string>)
        expect(type_of(covariant.default(null).def.default)).to_equal(
            type<null>
        )
        // @ts-expect-error Defaults must satisfy the variable constraint.
        constrained.default(z.number())
    }
)
