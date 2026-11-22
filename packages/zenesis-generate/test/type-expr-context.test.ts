import { testOwner, testWorld } from "./test-owner.js"
import { jest } from "@jest/globals"
import { TypeExprContext } from "@lib/expressions/type-expr-context"
import { NodeMap } from "@lib/utils/node-map"
import { tf } from "@lib/utils/tf"
import {
    SyntaxKind,
    isFunctionTypeNode,
    isMappedTypeNode,
    isOptionalTypeNode,
    isTupleTypeNode,
    isTypeReferenceNode,
    isUnionTypeNode,
    type TypeReferenceNode
} from "@typescript/native/ast"
import {
    ZsProperty,
    ZsEnum,
    ZsExternalModule,
    ZsFunction,
    ZsGenericFunction,
    ZsGenericTypeAlias,
    ZsIf,
    ZsKeyof,
    ZsLookup,
    ZsMapped,
    ZsMappedKeyRef,
    ZsThis,
    ZsTypeAlias,
    ZsTypeKind,
    ZsTypeVar,
    type ZsReferableTypeLike
} from "@zenesis/schema"
import { z } from "zod"

const missing = jest.fn<(schema: ZsReferableTypeLike) => TypeReferenceNode>()
let context: TypeExprContext

function reference(name: string) {
    return tf.createTypeReferenceNode(tf.createIdentifier(name))
}

beforeEach(() => {
    missing.mockReset().mockImplementation(() => {
        throw new Error("Unexpected declaration reference")
    })
    context = new TypeExprContext(NodeMap.create(missing))
})

it.each([
    {
        name: "aliases",
        schema: ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
    },
    {
        name: "enums",
        schema: ZsEnum.create({ First: "first" }).Declare("Choice", testOwner)
    },
    {
        name: "external imports",
        schema: testWorld().externalModule().Declare("library").import("Value")
    },
    {
        name: "type arguments",
        schema: ZsTypeVar.create("T").arg
    },
    {
        name: "mapped keys",
        schema: ZsMappedKeyRef.create("K", z.string())
    }
])("resolves and caches references for $name", ({ schema }) => {
    const resolved = reference("Resolved")
    missing.mockReturnValue(resolved)

    expect(context.recurse(schema)).toBe(resolved)
    expect(context.get(schema)).toBe(resolved)
    expect(missing).toHaveBeenCalledTimes(1)
    expect(missing).toHaveBeenCalledWith(schema)
})

it("reuses declaration references for metadata clones during recursion", () => {
    const schema = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
    const clone = schema.meta({ title: "Another use" })
    const resolved = reference("Resolved")
    missing.mockReturnValue(resolved)

    const generated = context.recurse(z.union([schema, z.array(clone)]))

    expect(generated.types[0]).toBe(resolved)
    expect(generated.types[1]).toMatchObject({
        kind: SyntaxKind.ArrayType,
        elementType: resolved
    })
    expect(missing).toHaveBeenCalledTimes(1)
    expect(missing).toHaveBeenCalledWith(schema)
})

it("uses explicit bindings and replacement reference maps", () => {
    const schema = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
    const original = reference("Original")
    const replacement = reference("Replacement")
    const bound = context.set(schema, original)
    const recreated = bound.create(
        NodeMap.create(missing).set(schema, replacement)
    )

    expect(bound.recurse(z.array(schema)).elementType).toBe(original)
    expect(recreated.recurse(z.array(schema)).elementType).toBe(replacement)
    expect(missing).not.toHaveBeenCalled()
})

it("resolves generic instantiations with scoped arguments without mutating the target reference", () => {
    const first = ZsTypeVar.create("T")
    const second = ZsTypeVar.create("U")
    const generic = ZsGenericTypeAlias.create(
        [first, second], () => z.tuple([first.arg, second.arg])
    ).Declare("Pair", testOwner)
    const variable = ZsTypeVar.create("V")
    const target = reference("RenamedPair")
    const scoped = context.set(generic, target).withTypeVars([variable])
    const instance = generic.make(z.array(variable.arg), z.number())

    const generated = scoped.recurse(instance.meta({ title: "Pair" }))
    const another = scoped.recurse(generic.make(z.string(), z.boolean()))

    expect(generated.typeName).toBe(target.typeName)
    expect(generated.typeArguments?.map(argument => argument)).toMatchObject([
        {
            kind: SyntaxKind.ArrayType,
            elementType: { typeName: { text: "V" } }
        },
        { kind: SyntaxKind.NumberKeyword }
    ])
    expect(another.typeArguments?.map(argument => argument)).toMatchObject([
        { kind: SyntaxKind.StringKeyword },
        { kind: SyntaxKind.BooleanKeyword }
    ])
    expect(target.typeArguments).toBeUndefined()
    expect(missing).not.toHaveBeenCalled()
})

it("recursively resolves nested foreign instantiations and caches only their declarations", () => {
    const imported = testWorld().externalModule().Declare("external").import("Container")
    const value = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
    const importedReference = reference("ImportedContainer")
    const valueReference = reference("ResolvedValue")
    missing.mockImplementation(node => {
        if (node.def.id === imported.def.id) {
            return importedReference
        }
        if (node.def.id === value.def.id) {
            return valueReference
        }
        throw new Error("Unexpected declaration reference")
    })
    const instance = imported.make(imported.make(value), z.array(value))

    const generated = context.recurse(instance)
    context.recurse(instance.meta({ title: "Container" }))

    expect(generated.typeName).toBe(importedReference.typeName)
    const nested = generated.typeArguments?.[0]
    expect(nested?.kind).toBe(SyntaxKind.TypeReference)
    if (nested && isTypeReferenceNode(nested)) {
        expect(nested.typeName).toBe(importedReference.typeName)
        expect(nested.typeArguments?.[0]).toBe(valueReference)
    }
    expect(generated.typeArguments?.[1]).toMatchObject({
        kind: SyntaxKind.ArrayType,
        elementType: valueReference
    })
    expect(missing).toHaveBeenCalledTimes(2)
    expect(missing).toHaveBeenNthCalledWith(1, imported)
    expect(missing).toHaveBeenNthCalledWith(2, value)
})

it("propagates failures while resolving instantiation arguments", () => {
    const imported = testWorld().externalModule().Declare("external").import("Container")
    const scoped = context.set(imported, reference("Container"))

    expect(() => scoped.recurse(imported.make(z.custom()))).toThrow(
        "Node type not handled: custom"
    )
    expect(missing).not.toHaveBeenCalled()
})

it("shares type-variable bindings with newly created member contexts", () => {
    const variable = ZsTypeVar.create("T")
    const scoped = context.withTypeVars([variable])
    const members = scoped.createMemberContext()

    const [property] = members.convert(
        ZsProperty.create(variable.arg).Declare("value", testOwner)
    )

    expect(property.type).toBe(scoped.recurse(variable.arg))
    expect(property.type).toMatchObject({ typeName: { text: "T" } })
    expect(missing).not.toHaveBeenCalled()
})

it("converts shapes in order and shares references with function properties", () => {
    const schema = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
    const resolved = reference("Resolved")
    const scoped = context.set(schema, resolved)

    const properties = scoped.convertZodShape({
        required: schema,
        optional: schema.optional().readonly(),
        callback: ZsFunction.create(schema).returns(schema)
    })

    expect(properties.map(property => property.kind)).toEqual([
        SyntaxKind.PropertySignature,
        SyntaxKind.PropertySignature,
        SyntaxKind.PropertySignature
    ])
    expect(properties.map(property => property.name)).toMatchObject([
        { text: "required" },
        { text: "optional" },
        { text: "callback" }
    ])
    expect(properties[0].type).toBe(resolved)
    expect(properties[1].type).toBe(resolved)
    expect(properties[1].postfixToken?.kind).toBe(SyntaxKind.QuestionToken)
    expect(properties[1].modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.ReadonlyKeyword
    ])
    const callback = properties[2].type
    expect(callback?.kind).toBe(SyntaxKind.FunctionType)
    if (callback && isFunctionTypeNode(callback)) {
        expect(callback.parameters[0].type).toBe(resolved)
        expect(callback.type).toBe(resolved)
    }
    expect(missing).not.toHaveBeenCalled()
})

it("recurses through both map arguments and nested ambient containers", () => {
    const key = ZsTypeAlias.create(() => z.string()).Declare("Key", testOwner)
    const value = ZsTypeAlias.create(() => z.number()).Declare("Value", testOwner)
    const keyReference = reference("ResolvedKey")
    const valueReference = reference("ResolvedValue")
    const scoped = context.set(key, keyReference).set(value, valueReference)

    const generated = scoped.recurse(z.map(key, z.set(z.promise(value))))

    expect(generated.typeName).toMatchObject({ text: "Map" })
    expect(generated.typeArguments?.[0]).toBe(keyReference)
    const set = generated.typeArguments?.[1]
    expect(set).toMatchObject({
        kind: SyntaxKind.TypeReference,
        typeName: { text: "Set" }
    })
    if (set && isTypeReferenceNode(set)) {
        const promise = set.typeArguments?.[0]
        expect(promise).toMatchObject({
            kind: SyntaxKind.TypeReference,
            typeName: { text: "Promise" }
        })
        if (promise && isTypeReferenceNode(promise)) {
            expect(promise.typeArguments?.[0]).toBe(valueReference)
        }
    }
    expect(missing).not.toHaveBeenCalled()
})

it("resolves tuple items, union branches, and array-valued rest elements", () => {
    const schema = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
    const resolved = reference("Resolved")
    const scoped = context.set(schema, resolved)

    const generated = scoped.recurse(
        z
            .tuple([schema.optional(), z.union([schema, ZsThis.create()])])
            .rest(z.array(schema))
    )

    expect(generated.elements.map(element => element.kind)).toEqual([
        SyntaxKind.OptionalType,
        SyntaxKind.UnionType,
        SyntaxKind.RestType
    ])
    const optional = generated.elements[0]
    if (isOptionalTypeNode(optional)) {
        expect(optional.type).toBe(resolved)
    }
    const union = generated.elements[1]
    if (isUnionTypeNode(union)) {
        expect(union.types[0]).toBe(resolved)
        expect(union.types[1].kind).toBe(SyntaxKind.ThisType)
    }
    expect(generated.elements[2]).toMatchObject({
        type: {
            kind: SyntaxKind.ArrayType,
            elementType: {
                kind: SyntaxKind.ArrayType,
                elementType: resolved
            }
        }
    })
    expect(missing).not.toHaveBeenCalled()
})

it("passes through stacked default, prefault, and catch wrappers", () => {
    const schema = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
    const resolved = reference("Resolved")
    const scoped = context.set(schema, resolved)
    const wrapped = schema
        .default("default")
        .prefault("prefault")
        .catch("catch")

    expect(scoped.recurse(wrapped)).toBe(resolved)
    expect(missing).not.toHaveBeenCalled()
})

it("resolves lazy schemas using the current reference bindings", () => {
    const schema = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
    const resolved = reference("Resolved")
    const scoped = context.set(schema, resolved)
    const getter = jest.fn(() => schema)
    const lazy = z.lazy(getter)
    getter.mockClear()

    expect(scoped.recurse(lazy)).toBe(resolved)
    expect(getter).toHaveBeenCalledTimes(1)
    expect(missing).not.toHaveBeenCalled()
})

it("binds generic variables before resolving dependent signatures", () => {
    const first = ZsTypeVar.create("T").extends(z.string())
    const second = ZsTypeVar.create("U").extends(first.arg).default(first.arg)
    const schema = ZsGenericFunction.create(
        [first, second],
        ZsFunction.create(first.arg).returns(z.array(second.arg))
    )

    const generated = context.recurse(schema)

    expect(generated.typeParameters).toHaveLength(2)
    expect(generated.typeParameters?.[0]).toMatchObject({
        name: { text: "T" },
        constraint: { kind: SyntaxKind.StringKeyword }
    })
    expect(generated.typeParameters?.[1]).toMatchObject({
        name: { text: "U" },
        constraint: { typeName: { text: "T" } },
        defaultType: { typeName: { text: "T" } }
    })
    expect(generated.parameters[0].type).toMatchObject({
        typeName: { text: "T" }
    })
    expect(generated.type).toMatchObject({
        kind: SyntaxKind.ArrayType,
        elementType: { typeName: { text: "U" } }
    })
    expect(missing).not.toHaveBeenCalled()
})

it("keeps outer mapped keys available in nested mapped values", () => {
    const schema = ZsMapped.create("Outer")
        .in(z.enum(["a", "b"]))
        .to(outer =>
            ZsMapped.create("Inner")
                .in(z.enum(["x", "y"]))
                .to(inner => z.tuple([outer, inner]))
        )

    const generated = context.recurse(schema)

    expect(generated.typeParameter).toMatchObject({
        name: { text: "Outer" },
        constraint: { kind: SyntaxKind.UnionType }
    })
    expect(generated.nameType).toMatchObject({
        typeName: { text: "Outer" }
    })
    const inner = generated.type
    expect(inner?.kind).toBe(SyntaxKind.MappedType)
    if (inner && isMappedTypeNode(inner)) {
        expect(inner.typeParameter).toMatchObject({
            name: { text: "Inner" },
            constraint: { kind: SyntaxKind.UnionType }
        })
        expect(inner.nameType).toMatchObject({
            typeName: { text: "Inner" }
        })
        expect(inner.type?.kind).toBe(SyntaxKind.TupleType)
        if (inner.type && isTupleTypeNode(inner.type)) {
            expect(inner.type.elements.map(element => element)).toMatchObject([
                { typeName: { text: "Outer" } },
                { typeName: { text: "Inner" } }
            ])
        }
    }
    expect(missing).not.toHaveBeenCalled()
})

it("resolves all conditional branches within the current variable bindings", () => {
    const variable = ZsTypeVar.create("T")
    const schema = ZsIf.create(variable.arg)
        .extends(() => z.string())
        .true(() => z.array(variable.arg))
        .false(z.number())

    const generated = context.withTypeVars([variable]).recurse(schema)

    expect(generated).toMatchObject({
        kind: SyntaxKind.ConditionalType,
        checkType: { typeName: { text: "T" } },
        extendsType: { kind: SyntaxKind.StringKeyword },
        trueType: {
            kind: SyntaxKind.ArrayType,
            elementType: { typeName: { text: "T" } }
        },
        falseType: { kind: SyntaxKind.NumberKeyword }
    })
    expect(missing).not.toHaveBeenCalled()
})

it("resolves declaration targets in keyof and indexed access expressions", () => {
    const schema = ZsTypeAlias.create(() =>
        z.object({ name: z.string() })).Declare("Model", testOwner)
    const resolved = reference("ResolvedModel")
    const scoped = context.set(schema, resolved)

    const keyof = scoped.recurse(ZsKeyof.create(schema))
    const lookup = scoped.recurse(ZsLookup.create(schema, z.literal("name")))

    expect(keyof.operator).toBe(SyntaxKind.KeyOfKeyword)
    expect(keyof.type).toBe(resolved)
    expect(lookup.objectType).toBe(resolved)
    expect(lookup.indexType).toMatchObject({
        kind: SyntaxKind.LiteralType,
        literal: { text: "name" }
    })
    expect(missing).not.toHaveBeenCalled()
})

it.each([
    { schema: z.custom(), kind: "custom" },
    {
        schema: {
            def: { type: "custom", zsType: ZsTypeKind.ZsInferredTypeRef }
        },
        kind: ZsTypeKind.ZsInferredTypeRef
    },
    { schema: { def: { type: "unhandled" } }, kind: "unhandled" }
])("rejects unhandled schema kind $kind", ({ schema, kind }) => {
    // @ts-expect-error: intentionally passing an unhandled schema kind to test error handling
    expect(() => context.recurse(schema)).toThrow(
        `Node type not handled: ${kind}`
    )
})

it("rejects nonoptional wrappers rather than dropping the wrapper", () => {
    expect(() => context.recurse(z.string().optional().nonoptional())).toThrow(
        "Nonoptional wrappers are not supported in type generation"
    )
})

it("propagates reference resolution failures from nested expressions", () => {
    const schema = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
    const error = new Error("Cannot resolve Value")
    missing.mockImplementation(() => {
        throw error
    })

    expect(() => context.recurse(z.array(schema))).toThrow(error)
    expect(missing).toHaveBeenCalledWith(schema)
})
