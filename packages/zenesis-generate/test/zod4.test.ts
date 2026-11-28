import { testOwner } from "./test-owner.js"
import "./ts-text.js"
import { TypeExprContext } from "@lib/expressions/type-expr-context"
import { MemberContext } from "@lib/members/member-context"
import { NodeMap } from "@lib/utils/node-map"
import {
    SyntaxKind,
    isRestTypeNode,
    isPropertySignatureDeclaration,
    isTypeLiteralNode
} from "@typescript/native/ast"
import { z } from "zod"
import {
    ZsConstructor,
    ZsConstruct,
    ZsFunction,
    ZsGenericFunction,
    ZsIndexer,
    ZsCall,
    ZsTypeVar
} from "@zenesis/schema"

const context = new TypeExprContext(
    NodeMap.create(() => {
        throw new Error("Unexpected declaration reference")
    })
)

it("dispatches native Zod 4 primitives and containers", () => {
    expect(context.recurse(z.string()).kind).toBe(SyntaxKind.StringKeyword)
    expect(context.recurse(z.array(z.number())).kind).toBe(SyntaxKind.ArrayType)
    expect(context.recurse(z.object({ name: z.string() })).kind).toBe(SyntaxKind.TypeLiteral)
    expect(context.recurse(z.enum(["a", "b"])).kind).toBe(SyntaxKind.UnionType)
    expect(context.recurse(z.literal(["a", "b"])).kind).toBe(SyntaxKind.UnionType)
    expect(
        context.recurse(
            z.discriminatedUnion("kind", [
                z.object({ kind: z.literal("a") }),
                z.object({ kind: z.literal("b") })
            ])
        ).kind
    ).toBe(SyntaxKind.UnionType)
})

it("converts both native and Zenesis functions", () => {
    const native = z.function({
        input: z.tuple([z.string()]),
        output: z.number()
    })
    const custom = ZsFunction.create(z.string()).returns(z.number())

    for (const schema of [native, custom]) {
        const generated = context.recurse(schema)
        expect(generated.kind).toBe(SyntaxKind.FunctionType)
        expect(generated.parameters).toHaveLength(1)
        expect(generated.parameters[0].type?.kind).toBe(SyntaxKind.StringKeyword)
        expect(generated.type?.kind).toBe(SyntaxKind.NumberKeyword)
    }
})

it("emits arrays for tuple rest types", () => {
    const tuple = context.recurse(z.tuple([z.string()]).rest(z.number()))
    expect(tuple.elements[1].kind).toBe(SyntaxKind.RestType)
    const rest = tuple.elements[1]
    if (isRestTypeNode(rest)) {
        expect(rest.type.kind).toBe(SyntaxKind.ArrayType)
    }
})

it("handles wrapped schemas, collections, and all literal value kinds", () => {
    const schemas = [
        z.promise(z.string()),
        z.map(z.string(), z.number()),
        z.set(z.string()),
        z.record(z.string(), z.number()),
        z.string().readonly(),
        z.string().default("text"),
        z.string().prefault("text"),
        z.string().catch("text"),
        z.string().exactOptional(),
        z.literal(null),
        z.literal(undefined),
        z.literal(-1),
        z.literal(42n),
        z.literal(-42n)
    ]
    for (const schema of schemas) {
        expect(context.recurse(schema)).toBeDefined()
    }
})

it("distinguishes exhaustive and partial enum-keyed records", () => {
    const keys = z.enum(["a", "b"])
    const exhaustive = context.recurse(z.record(keys, z.number()))
    const partial = context.recurse(z.partialRecord(keys, z.number()))

    expect(exhaustive.typeName).toMatchObject({ text: "Record" })
    expect(partial.typeName).toMatchObject({ text: "Partial" })
    expect(partial.typeArguments).toHaveLength(1)
})

it("emits numeric enum values without reverse mapping names", () => {
    enum Direction {
        Up,
        Down
    }
    const generated = context.recurse(z.enum(Direction))

    expect(generated.types).toHaveLength(2)
    for (const member of generated.types) {
        expect(member).toMatchObject({
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.NumericLiteral }
        })
    }
})

it("preserves optional and readonly object property modifiers", () => {
    const generated = context.recurse(
        z.object({
            required: z.string(),
            maybe: z.number().optional().readonly()
        })
    )
    if (!isTypeLiteralNode(generated)) throw new Error("expected a type literal")
    expect(generated.members).toHaveLength(2)
    expect(generated.members[0]).toMatchObject({
        kind: SyntaxKind.PropertySignature,
        type: { kind: SyntaxKind.StringKeyword }
    })
    const property = generated.members[1]
    expect(isPropertySignatureDeclaration(property)).toBe(true)
    if (isPropertySignatureDeclaration(property)) {
        expect(property.postfixToken?.kind).toBe(SyntaxKind.QuestionToken)
        expect(property.modifiers?.map(modifier => modifier.kind)).toEqual([
            SyntaxKind.ReadonlyKeyword
        ])
        expect(property.type?.kind).toBe(SyntaxKind.NumberKeyword)
    }
})

it.each([
    {
        name: "plain object",
        schema: z.object({ a: z.string() }),
        expected: "{ a: string }"
    },
    {
        name: "strict object",
        schema: z.strictObject({ a: z.string() }),
        expected: "{ a: string }"
    },
    {
        name: "catchall never",
        schema: z.object({ a: z.string() }).catchall(z.never()),
        expected: "{ a: string }"
    },
    {
        name: "loose object",
        schema: z.looseObject({ a: z.string() }),
        expected: "{ a: string; [key: string]: unknown }"
    },
    {
        name: "passthrough object",
        schema: z.object({ a: z.string() }).passthrough(),
        expected: "{ a: string; [key: string]: unknown }"
    },
    {
        name: "catchall any",
        schema: z.object({ a: z.string() }).catchall(z.any()),
        expected: "{ a: string; [key: string]: any }"
    },
    {
        name: "catchall without properties",
        schema: z.object({}).catchall(z.number()),
        expected: "{ [key: string]: number }"
    },
    {
        name: "catchall with properties",
        schema: z.object({ a: z.string() }).catchall(z.number()),
        expected: "{ a: string } & { [key: string]: number }"
    },
    {
        name: "catchall with optional properties",
        schema: z.object({ a: z.string().optional() }).catchall(z.number()),
        expected: "{ a?: string } & { [key: string]: number }"
    },
    {
        name: "composite catchall",
        schema: z.object({ a: z.string() }).catchall(z.union([z.number(), z.boolean()])),
        expected: "{ a: string } & { [key: string]: number | boolean }"
    },
    {
        name: "nested catchall",
        schema: z.object({ inner: z.looseObject({}) }),
        expected: "{ inner: { [key: string]: unknown } }"
    }
])("emits catchall index signatures: $name", ({ schema, expected }) => {
    expect(context.recurse(schema)).toBeTs(expected)
})

it("emits generic function constraints and defaults", () => {
    const variable = ZsTypeVar.create("T").extends(z.string()).default(z.literal("text"))
    const fn = ZsFunction.create(variable.arg).returns(variable.arg)
    const generic = ZsGenericFunction.create([variable], fn)
    const generated = context.recurse(generic)

    expect(generated.typeParameters).toHaveLength(1)
    expect(generated.typeParameters?.[0].constraint?.kind).toBe(SyntaxKind.StringKeyword)
    expect(generated.typeParameters?.[0].defaultType?.kind).toBe(SyntaxKind.LiteralType)
    expect(generated.parameters[0].type?.kind).toBe(SyntaxKind.TypeReference)
    expect(generated.type?.kind).toBe(SyntaxKind.TypeReference)
})

it("dispatches structural members through their public definitions", () => {
    const members = new MemberContext(
        NodeMap.create(() => {
            throw new Error("Unexpected declaration reference")
        })
    )
    const constructor = ZsConstructor.create(z.tuple([z.string()])).Declare(testOwner)
    const generatedConstructor = members.convert(constructor)
    expect(generatedConstructor.kind).toBe(SyntaxKind.Constructor)
    expect(generatedConstructor.parameters[0].type?.kind).toBe(SyntaxKind.StringKeyword)

    const indexer = ZsIndexer.create(z.string(), z.number()).Declare(testOwner)
    const generatedIndexer = members.convert(indexer)
    expect(generatedIndexer.kind).toBe(SyntaxKind.IndexSignature)
    expect(generatedIndexer.type?.kind).toBe(SyntaxKind.NumberKeyword)

    const fn = ZsFunction.create(z.string()).returns(z.number())
    const overloads = ZsCall.create([fn]).Declare(testOwner)
    const call = members.convert(overloads)
    expect(call).toHaveLength(1)
    expect(call[0].kind).toBe(SyntaxKind.CallSignature)

    const construct = members.convert(
        ZsConstruct.create(overloads.def.overloads).Declare(testOwner)
    )
    expect(construct[0].kind).toBe(SyntaxKind.ConstructSignature)
})

it("rejects transforms with an informative error", () => {
    expect(() => context.recurse(z.transform(value => value))).toThrow(
        expect.objectContaining({
            code: "zenesis/expression/unsupported-transform",
            message: expect.stringContaining("Cannot generate a type for a Zod transform")
        })
    )
})

it.each([
    [".transform()", z.string().transform(value => value.length)],
    ["z.preprocess()", z.preprocess(value => String(value), z.string())],
    [".pipe()", z.string().pipe(z.string().min(1))],
    [
        "z.codec()",
        z.codec(z.string(), z.number(), {
            decode: value => Number(value),
            encode: value => String(value)
        })
    ]
] as const)("rejects pipelines created by %s and names their source", (source, schema) => {
    expect(() => context.recurse(schema)).toThrow(
        expect.objectContaining({
            code: "zenesis/expression/unsupported-pipeline",
            message: expect.stringContaining(
                `Cannot generate a type for a Zod pipeline (created by ${source})`
            )
        })
    )
})
