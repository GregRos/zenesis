import type { TypeNode } from "typescript/ast"
import { z } from "zod"
import { ZsAstExpr } from "@lib/expressions/ast-expr"
import { ZsFunction } from "@lib/expressions/function"
import { ZsGenericFunction } from "@lib/expressions/generic-function"
import { ZsIf } from "@lib/expressions/if"
import { ZsKeyof } from "@lib/expressions/keyof"
import { ZsLookup } from "@lib/expressions/lookup"
import { ZsMappedKeyRef } from "@lib/expressions/map-arg"
import { ZsMapped } from "@lib/expressions/mapped"
import { ZsDeclCallSignatures } from "@lib/members/call-signatures"
import { ZsThis } from "@lib/expressions/this"
import { ZsTypeAlias } from "@lib/declarations/alias"
import { ZsGeneric } from "@lib/generics/generic"
import { ZsTypeArg } from "@lib/generics/type-arg"
import { ZsTypeVar } from "@lib/generics/type-var"
import { isCallSignatures } from "@lib/utils/check/is-member"
import { ZsMemberKind } from "@lib"

it("builds function schemas", () => {
    const fn = ZsFunction.create(z.string())
        .rest(z.number())
        .returns(z.boolean())

    expect(fn.def.args).toBeInstanceOf(z.ZodTuple)
    expect(fn.def.args.def.rest).toBeInstanceOf(z.ZodNumber)
    expect(fn.def.returns).toBeInstanceOf(z.ZodBoolean)
    const parsed = fn.actsLike.parse(
        (text: string, ...numbers: number[]) => !!(text.length + numbers.length)
    )
    expect(parsed("hello", 1, 2)).toBe(true)
    expect(parsed("")).toBe(false)
})

it("creates generic functions and structural call signatures", () => {
    const variable = ZsTypeVar.create("T")
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const generic = ZsGenericFunction.create([variable], fn)
    const overloads = ZsDeclCallSignatures.create(() => [fn])

    expect(generic.actsLike).toBe(fn)
    expect(generic.def.vars).toEqual([variable])
    expect(overloads.def.overloads).toEqual([fn])
    expect(isCallSignatures(overloads)).toBe(true)
    expect(isCallSignatures(fn)).toBe(false)
    expect(overloads.def.memberType).toBe(ZsMemberKind.CallSignature)
    expect(overloads).not.toBeInstanceOf(z.ZodType)
    expect(overloads).not.toHaveProperty("parse")
    expect(overloads.def).not.toHaveProperty("type")
    expect(() => ZsDeclCallSignatures.create(() => [])).toThrow(
        "At least one overload is required."
    )
})

it("creates and instantiates generic declarations", () => {
    const typeVar = ZsTypeVar.create("T")
        .extends(z.string())
        .default(z.literal("fallback"))
        .const(true)
        .variance("out")
    const alias = ZsTypeAlias.create("Box", () => z.string())
    const generic = ZsGeneric.create(alias, [typeVar])
    const typeArgument = z.string()
    const instance = generic.make(typeArgument)

    expect(typeVar.name).toBe("T")
    expect(typeVar.arg).toBeInstanceOf(ZsTypeArg)
    expect(typeVar.arg.name).toBe("T")
    expect(typeVar.def.const).toBe(true)
    expect(typeVar.def.variance).toBe("out")
    expect(typeVar.def.default).toBeInstanceOf(z.ZodLiteral)
    expect(generic.name).toBe("Box")
    expect(generic.vars).toEqual([typeVar])
    expect(instance.deref()).toBe(alias)
    expect(instance.typeArgs).toEqual([typeArgument])
})

it("builds conditional, keyof, lookup, and mapping expressions", () => {
    const conditional = ZsIf.create(z.string())
        .extends(() => z.string())
        .then(() => z.boolean())
        .else(z.number())
    const object = z.object({ name: z.string(), count: z.number() })
    const keyof = ZsKeyof.create(object)
    const lookup = ZsLookup.create(object, z.literal("name"))
    const mappedRef = ZsMappedKeyRef.create("K", z.enum(["a", "b"]))
    const mapped = ZsMapped.create("K")
        .in(z.enum(["a", "b"]))
        .as(() => z.enum(["a", "b"]))
        .to(() => z.number())
        .modify("readonly", "+")

    expect(conditional.safeParse(true).success).toBe(true)
    expect(conditional.safeParse(4).success).toBe(true)
    expect(conditional.safeParse("no").success).toBe(false)
    expect(keyof.of).toBe(object)
    expect(lookup.def.target).toBe(object)
    expect(lookup.def.index).toBeInstanceOf(z.ZodLiteral)
    expect(mappedRef.name).toBe("K")
    expect(conditional).toBeInstanceOf(ZsIf)
    expect(keyof).toBeInstanceOf(ZsKeyof)
    expect(lookup).toBeInstanceOf(ZsLookup)
    expect(mappedRef).toBeInstanceOf(ZsMappedKeyRef)
    expect(mapped).toBeInstanceOf(ZsMapped)
    expect(mappedRef.actsLike).toBe(mappedRef.def.in)
    expect(mapped.def.modifiers.readonly).toBe("+")
    expect(mapped.actsLike.parse({ a: 1, b: 2 })).toEqual({ a: 1, b: 2 })
})

it("wraps AST expressions and the this type", () => {
    const node = {} as TypeNode
    const expression = ZsAstExpr.create(node, z.string())
    const thisType = ZsThis.create()

    expect(expression.ast).toBe(node)
    expect(expression.actsLike).toBeInstanceOf(z.ZodString)
    expect(expression.parse("text")).toBe("text")
    expect(() => expression.def.staticType()).toThrow("Should not be called.")
    expect(thisType.actsLike).toBeInstanceOf(z.ZodAny)
    expect(thisType.parse({})).toEqual({})
})

it("initializes argument names and declarations for every type variable variant", () => {
    const original = ZsTypeVar.create("T")
    const variants = [
        original,
        original.extends(z.string()),
        original.default(z.literal("fallback")),
        original.const(true),
        original.variance("inout")
    ]

    for (const variable of variants) {
        expect(variable.arg.name).toBe("T")
        expect(variable.arg.declaration).toBe(variable)
        expect(variable.arg).toBe(variable.arg)
    }
    expect(original.def.const).toBe(false)
    expect(original.def.variance).toBe("")
})
