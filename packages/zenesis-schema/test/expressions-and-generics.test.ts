import type { TypeNode } from "@typescript/native/ast"
import { jest } from "@jest/globals"
import { z } from "zod"
import { ZsAstExpr } from "@lib/expressions/custom/ast-expr"
import { ZsFunction } from "@lib/expressions/function/function"
import { ZsGenericFunction } from "@lib/expressions/function/generic-function"
import { ZsIf } from "@lib/expressions/conditional/if"
import { ZsKeyof } from "@lib/expressions/key/keyof"
import { ZsLookup } from "@lib/expressions/key/lookup"
import { ZsMappedKeyRef } from "@lib/expressions/mapped/map-arg"
import { ZsMapped } from "@lib/expressions/mapped/mapped"
import { ZsThis } from "@lib/expressions/scoped/this"
import { declarationIds } from "@lib/core/id-provider"
import { isZsCallSignatures } from "@lib/utils/check/is-member"
import {
    DeclarationFactory,
    REGISTER,
    ZsCall,
    ZsMemberKind,
    ZsTypeArg,
    ZsTypeKind,
    ZsTypeVar,
    _ZsInstantiation
} from "@lib"

function owner() {
    return { [REGISTER]: jest.fn(() => "0") }
}

it("builds function schemas", () => {
    const fn = ZsFunction.create(z.string()).rest(z.number()).returns(z.boolean())

    expect(fn.def.args).toBeInstanceOf(z.ZodTuple)
    expect(fn.def.args.def.rest).toBeInstanceOf(z.ZodNumber)
    expect(fn.def.returns).toBeInstanceOf(z.ZodBoolean)
    const parsed = fn.parse(
        (text: string, ...numbers: number[]) => !!(text.length + numbers.length)
    )
    expect(parsed("hello", 1, 2)).toBe(true)
    expect(parsed("")).toBe(false)
})

it("creates generic functions and structural call signatures", () => {
    const variable = ZsTypeVar.create("T")
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const generic = ZsGenericFunction.create([variable], fn)
    const overloads = ZsCall.create([fn], owner()).Declare()

    expect(generic.def.innerType).toBe(fn)
    expect(generic.def.vars).toEqual([variable])
    expect(overloads.def.overloads).toEqual([fn])
    expect(isZsCallSignatures(overloads)).toBe(true)
    expect(isZsCallSignatures(fn)).toBe(false)
    expect(overloads.def.zsType).toBe(ZsMemberKind.CallSignature)
    expect(overloads).not.toBeInstanceOf(z.ZodType)
    expect(overloads).not.toHaveProperty("parse")
    expect(overloads.def).not.toHaveProperty("member")
})

it("creates and instantiates generic declarations", () => {
    const typeVar = ZsTypeVar.create("T")
        .extends(z.string())
        .default(z.literal("fallback"))
        .const(true)
        .variance("out")
    const generic = new DeclarationFactory(owner())
        .forall("T")
        .where("T", () => typeVar)
        .typeAlias(() => z.string())
        .Declare("Box")
    const typeArgument = z.string()
    const instance = generic.make(typeArgument)

    expect(typeVar.name).toBe("T")
    expect(typeVar.arg).toBeInstanceOf(ZsTypeArg)
    expect(typeVar.arg.name).toBe("T")
    expect(typeVar.def.const).toBe(true)
    expect(typeVar.def.variance).toBe("out")
    expect(typeVar.def.default).toBeInstanceOf(z.ZodLiteral)
    expect(generic.def.name).toBe("Box")
    expect(generic.vars).toEqual([typeVar])
    expect(instance).toBeInstanceOf(_ZsInstantiation)
    expect(instance.def.type).toBe("custom")
    expect(instance.def.zsType).toBe(ZsTypeKind.ZsInstantiation)
    expect(instance.def.generic).toBe(generic)
    expect(instance.def.args).toEqual([typeArgument])
    expect(instance.parse("value")).toBe("value")
    expect(instance.safeParse(42).success).toBe(false)
})

it("preserves instantiation definitions and validation through metadata clones", () => {
    const generic = new DeclarationFactory(owner())
        .forall("T")
        .where("T", variable => variable.extends(z.string()))
        .typeAlias((_, args) => args.T)
        .Declare("Value")
    const argument = z.string()
    const instance = generic.make(argument)
    const described = instance.meta({ title: "Value" }).refine(value => value.length > 2)
    const array = z.array(described)

    expect(described).toBeInstanceOf(_ZsInstantiation)
    expect(described.def.generic).toBe(generic)
    expect(described.def.args[0]).toBe(argument)
    expect(described.def).not.toHaveProperty("id")
    expect(array.parse(["valid"])).toEqual(["valid"])
    expect(array.safeParse(["x"]).success).toBe(false)
    expect(instance.parse("x")).toBe("x")
})

it.each(["class", "interface"] as const)("exposes the underlying generic %s body schema", kind => {
    const factory = new DeclarationFactory(owner()).forall("T")
    const generic =
        kind === "class"
            ? factory
                  .class(function* () {
                      yield this.property(z.string()).Declare("name")
                  })
                  .Declare("Box")
            : factory
                  .interface(function* () {
                      yield this.property(z.string()).Declare("name")
                  })
                  .Declare("Box")
    const instance = generic.make(z.number())

    expect(instance.parse({ name: "value" })).toEqual({ name: "value" })
    expect(instance.safeParse({ name: 1 }).success).toBe(false)
})

it("builds conditional, keyof, lookup, and mapping expressions", () => {
    const conditional = ZsIf.create(z.string())
        .extends(() => z.string())
        .true(() => z.boolean())
        .false(z.number())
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
    expect(lookup.def.key).toBeInstanceOf(z.ZodLiteral)
    expect(mappedRef.name).toBe("K")
    expect(conditional).toBeInstanceOf(ZsIf)
    expect(keyof).toBeInstanceOf(ZsKeyof)
    expect(lookup).toBeInstanceOf(ZsLookup)
    expect(mappedRef).toBeInstanceOf(ZsMappedKeyRef)
    expect(mapped).toBeInstanceOf(ZsMapped)
    expect(mappedRef.safeParse("c").success).toBe(false)
    expect(mapped.def.modifiers.readonly).toBe("+")
    expect(mapped.parse({ a: 1, b: 2 })).toEqual({ a: 1, b: 2 })
})

it("wraps AST expressions and the this type", () => {
    const node = {} as TypeNode
    const expression = ZsAstExpr.create(node, z.string())
    const thisType = ZsThis.create()

    expect(expression.ast).toBe(node)
    expect(expression.safeParse(42).success).toBe(false)
    expect(expression.parse("text")).toBe("text")
    expect(() => expression.def.staticType()).toThrow("Should not be called.")
    expect(thisType.parse({})).toEqual({})
})

it("creates arguments lazily and memoizes them for every type variable variant", () => {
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
        for (const variable of variants) {
            const argument = variable.arg
            expect(argument.name).toBe("T")
            expect(argument.declaration).toBe(variable)
            expect(variable.arg).toBe(argument)
        }
        expect(nextId).toHaveBeenCalledTimes(variants.length)
        expect(new Set(variants.map(variable => variable.arg.def.id)).size).toBe(variants.length)
        expect(original.def.const).toBe(false)
        expect(original.def.variance).toBe("")
    } finally {
        nextId.mockRestore()
    }
})
