import { jest } from "@jest/globals"
import { REGISTER, ZsMemberKind, ZsStruct, ZsTypeAlias, ZsTypeArg, ZsTypeVar } from "@lib"
import { declarationIds } from "@lib/core/id-provider"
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
    expect(variable).toBeInstanceOf(ZsStruct)
    expect(variable).not.toBeInstanceOf(z.ZodType)
    expect(Object.isFrozen(variable.def)).toBe(false)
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

it("creates arguments lazily with a distinct ID for every variant", () => {
    const nextId = jest.spyOn(declarationIds, "next")
    try {
        const original = ZsTypeVar.create("T")
        const variants = [
            original,
            original.extends(z.string()),
            original.default(z.literal("fallback")),
            original.const(true),
            original.variance("inout")
        ]
        expect(nextId).not.toHaveBeenCalled()
        for (const variant of variants) {
            expect(variant.arg).toMatchObject({ name: "T", declaration: variant })
        }
        expect(nextId).toHaveBeenCalledTimes(variants.length)
        expect(new Set(variants.map(variant => variant.arg.id)).size).toBe(variants.length)
    } finally {
        nextId.mockRestore()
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

declare.it("retains the type variable member discriminator", expect => {
    expect(type_of(ZsTypeVar.create("T").def.zsType)).to_equal(type<ZsMemberKind.TypeVar>)
})

declare.it("constrains defaults using schema input rather than output", expect => {
    const constrained = ZsTypeVar.create("T").extends(z.string())
    expect(type_of(constrained.def.default)).to_equal(type<null>)
    const defaultSchema = constrained.default(z.string().transform(value => value.length)).def.default
    expect(type<z.input<typeof defaultSchema>>).to_equal(type<string>)
    expect(zs_type_of(defaultSchema)).to_equal(type<number>)
    const alias = ZsTypeAlias.create(() => z.literal("text"), { [REGISTER]: () => "0" }).Declare(
        "Default"
    )
    expect(zs_type_of(constrained.default(alias).def.default)).to_equal(type<"text">)
})
