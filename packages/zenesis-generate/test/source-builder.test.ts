import { testOwner, testWorld } from "./test-owner.js"
import { TsSourceBuilder } from "@lib"
import {
    SyntaxKind,
    isClassDeclaration,
    isFunctionTypeNode,
    isImportDeclaration,
    isInterfaceDeclaration,
    isMappedTypeNode,
    isNamedImports,
    isPropertyDeclaration,
    isPropertySignatureDeclaration,
    isTupleTypeNode,
    isTypeAliasDeclaration,
    isTypeReferenceNode,
    isUnionTypeNode
} from "@typescript/native/ast"
import {
    type $Has_ClassShape,
    ZsFile,
    ZsKeyof,
    ZsMapped,
    ZsTypeAlias,
    ZsWorld
} from "@zenesis/schema"
import { existsSync, mkdtempSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join, resolve } from "path"
import { z } from "zod"

let directory: string

beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), "zenesis-source-builder-"))
})

afterEach(() => {
    rmSync(directory, { recursive: true, force: true })
})

it("builds blueprints and source files without writing to disk", () => {
    const world = ZsWorld.create("models")
    const shared = world
        .file(function* () {
            yield this.typeAlias(() => z.string()).Declare("Identifier")
        })
        .Declare("shared/models.ts")
    const entity = world.external("external-library").import("Entity")
    const file = testWorld()
        .file(function* () {
            yield this.interface(function* () {
                yield this.property(shared.Identifier).Declare("id")
                yield this.property(entity).Declare("entity")
            }).Declare("Consumer")
        })
        .Declare("features/consumer.ts")
    const root = join(directory, "unwritten")
    const builder = new TsSourceBuilder({ root })

    const blueprint = builder._buildBlueprint(file)
    const source = builder._buildSourceFile(file)

    expect([...blueprint.imports]).toEqual([
        ["../shared/models.js", new Set(["Identifier"])],
        ["external-library", new Set(["Entity"])]
    ])
    expect([...blueprint.declarations.keys()]).toEqual(["Consumer"])
    expect(resolve(source.fileName)).toBe(join(root, "features", "consumer.ts"))
    expect(source.statements).toHaveLength(3)
    expect(existsSync(root)).toBe(false)
})

it("builds blueprints with unexported local declarations", () => {
    const file = testWorld()
        .file(function* () {
            const local = this.typeAlias(() => z.string()).Declare("Local")
            yield this.interface(function* () {
                yield this.property(local).Declare("name")
            }).Declare("Public")
        })
        .Declare("models.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)
    const [publicDeclaration] = [...blueprint.declarations.values()].filter(isInterfaceDeclaration)

    expect([...blueprint.declarations.keys()]).toEqual(["Public", "Local"])
    expect(publicDeclaration.name.text).toBe("Public")
    expect(publicDeclaration.modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.ExportKeyword,
        SyntaxKind.DeclareKeyword
    ])
    expect(publicDeclaration.members.map(member => member)).toMatchObject([
        {
            name: { text: "name" },
            type: { typeName: { text: "Local" } }
        }
    ])
    expect(blueprint.declarations.get("Local")).toMatchObject({
        kind: SyntaxKind.TypeAliasDeclaration,
        name: { text: "Local" },
        type: { kind: SyntaxKind.StringKeyword }
    })
    expect(blueprint.declarations.get("Local")?.modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.DeclareKeyword
    ])
})

it("builds local, imported, and recursive generic instantiations with their type arguments", () => {
    const world = ZsWorld.create("models")
    const shared = world
        .file(function* () {
            yield this.forall("T")
                .interface(function* (args) {
                    yield this.property(args.T).Declare("value")
                })
                .Declare("Remote")
        })
        .Declare("shared.ts")
    const imported = world.external("external-library").import("Container")
    const file = testWorld()
        .file(function* () {
            const local = this.forall("T")
                .typeAlias(({ vars }) => z.array(vars.T))
                .Declare("Local")
            yield this.forall("T")
                .interface(function* (args) {
                    yield this.property(this.self.make(args.T).optional()).Declare("next")
                })
                .Declare("Recursive")
            yield this.typeAlias(() =>
                imported.make(shared.Remote.make(local.make(z.string())), local.make(z.number()))
            ).Declare("Result")
            yield this.interface(function* () {})
                .extends(shared.Remote.make(z.string()) as unknown as $Has_ClassShape)
                .Declare("Extended")
        })
        .Declare("consumer.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)

    expect([...blueprint.imports]).toEqual([
        ["external-library", new Set(["Container"])],
        ["./shared.js", new Set(["Remote"])]
    ])
    expect([...blueprint.declarations.keys()]).toEqual(["Recursive", "Result", "Extended", "Local"])
    const result = blueprint.declarations.get("Result")
    expect(result).toMatchObject({
        kind: SyntaxKind.TypeAliasDeclaration,
        type: { typeName: { text: "Container" } }
    })
    if (result && isTypeAliasDeclaration(result) && isTypeReferenceNode(result.type)) {
        expect(result.type.typeArguments?.map(argument => argument)).toMatchObject([
            {
                typeName: { text: "Remote" },
                typeArguments: expect.anything()
            },
            {
                typeName: { text: "Local" },
                typeArguments: expect.anything()
            }
        ])
        const remote = result.type.typeArguments?.[0]
        if (remote && isTypeReferenceNode(remote)) {
            const local = remote.typeArguments?.[0]
            expect(local).toMatchObject({ typeName: { text: "Local" } })
            if (local && isTypeReferenceNode(local)) {
                expect(local.typeArguments?.[0].kind).toBe(SyntaxKind.StringKeyword)
            }
        }
        const local = result.type.typeArguments?.[1]
        if (local && isTypeReferenceNode(local)) {
            expect(local.typeArguments?.[0].kind).toBe(SyntaxKind.NumberKeyword)
        }
    }
    const recursive = blueprint.declarations.get("Recursive")
    expect(recursive).toMatchObject({ kind: SyntaxKind.InterfaceDeclaration })
    if (recursive && isInterfaceDeclaration(recursive)) {
        const [property] = recursive.members.filter(isPropertySignatureDeclaration)
        expect(property.type).toMatchObject({ typeName: { text: "Recursive" } })
        expect(property.postfixToken?.kind).toBe(SyntaxKind.QuestionToken)
        if (property.type && isTypeReferenceNode(property.type)) {
            expect(property.type.typeArguments?.[0]).toMatchObject({
                typeName: { text: "T" }
            })
        }
    }
    expect(blueprint.declarations.get("Extended")).toMatchObject({
        kind: SyntaxKind.InterfaceDeclaration,
        heritageClauses: expect.anything()
    })
    const extended = blueprint.declarations.get("Extended")
    if (extended && isInterfaceDeclaration(extended)) {
        expect(extended.heritageClauses?.[0].types[0].typeArguments?.[0].kind).toBe(
            SyntaxKind.StringKeyword
        )
    }
    expect(blueprint.declarations.get("Local")?.modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.DeclareKeyword
    ])
})
it("builds deduplicated local and external imports before declarations", () => {
    const world = ZsWorld.create("models")
    const shared = world
        .file(function* () {
            yield this.typeAlias(() => z.string()).Declare("Identifier")
        })
        .Declare("shared/models.ts")
    const entity = world.external("external-library").import("Entity")
    world
        .file(function* () {
            yield this.interface(function* () {
                yield this.property(shared.Identifier).Declare("id")
                yield this.property(shared.Identifier).Declare("otherId")
                yield this.property(entity).Declare("entity")
                yield this.property(entity.meta({ title: "Entity" })).Declare("other")
            }).Declare("Consumer")
        })
        .Declare("features/consumer.ts")
    world
        .file(function* () {
            yield this.interface(function* () {
                yield this.property(shared.Identifier).Declare("id")
            }).Declare("LocalConsumer")
        })
        .Declare("shared/consumer.ts")
    const builder = new TsSourceBuilder({ root: directory })
    const [sharedSource, consumerSource, localSource] = world.files.map(file =>
        builder._buildSourceFile(file)
    )

    expect(
        sharedSource.statements
            .filter(isTypeAliasDeclaration)
            .map(declaration => declaration.name.text)
    ).toEqual(["Identifier"])
    expect(consumerSource.statements.map(statement => statement.kind)).toEqual([
        SyntaxKind.ImportDeclaration,
        SyntaxKind.ImportDeclaration,
        SyntaxKind.InterfaceDeclaration
    ])
    const imports = consumerSource.statements.filter(isImportDeclaration)
    expect(imports.map(declaration => declaration.moduleSpecifier)).toMatchObject([
        { text: "../shared/models.js" },
        { text: "external-library" }
    ])
    const importNames = imports.flatMap(declaration => {
        const bindings = declaration.importClause?.namedBindings
        return bindings && isNamedImports(bindings)
            ? [bindings.elements.map(specifier => specifier.name.text)]
            : []
    })
    expect(importNames).toEqual([["Identifier"], ["Entity"]])
    const [consumer] = consumerSource.statements.filter(isInterfaceDeclaration)
    expect(consumer.name.text).toBe("Consumer")
    expect(consumer.members.map(member => member)).toMatchObject([
        {
            name: { text: "id" },
            type: { typeName: { text: "Identifier" } }
        },
        {
            name: { text: "otherId" },
            type: { typeName: { text: "Identifier" } }
        },
        {
            name: { text: "entity" },
            type: { typeName: { text: "Entity" } }
        },
        {
            name: { text: "other" },
            type: { typeName: { text: "Entity" } }
        }
    ])
    expect(
        localSource.statements
            .filter(isImportDeclaration)
            .map(declaration => declaration.moduleSpecifier)
    ).toMatchObject([{ text: "./models.js" }])
    expect(
        localSource.statements
            .filter(isInterfaceDeclaration)
            .map(declaration => declaration.name.text)
    ).toEqual(["LocalConsumer"])
})

it("builds discovered declaration dependencies once without exporting them", () => {
    const file = testWorld()
        .file(function* () {
            const dependency = this.typeAlias(() => z.string()).Declare("Dependency")
            yield this.typeAlias(() => dependency).Declare("Public")
        })
        .Declare("models.ts")

    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)

    expect([...blueprint.declarations.keys()]).toEqual(["Public", "Dependency"])
    expect(blueprint.declarations.get("Public")).toMatchObject({
        kind: SyntaxKind.TypeAliasDeclaration,
        type: { typeName: { text: "Dependency" } }
    })
    expect(blueprint.declarations.get("Public")?.modifiers?.map(modifier => modifier.kind)).toEqual(
        [SyntaxKind.ExportKeyword, SyntaxKind.DeclareKeyword]
    )
    expect(blueprint.declarations.get("Dependency")).toMatchObject({
        kind: SyntaxKind.TypeAliasDeclaration,
        type: { kind: SyntaxKind.StringKeyword }
    })
    expect(
        blueprint.declarations.get("Dependency")?.modifiers?.map(modifier => modifier.kind)
    ).toEqual([SyntaxKind.DeclareKeyword])
})

it("builds cloned declarations and metadata references using their original identity", () => {
    const file = testWorld()
        .file(function* () {
            const local = this.typeAlias(() => z.string()).Declare("Local")
            const publicType = this.interface(function* () {
                yield this.property(local.describe("Name")).Declare("name")
                yield this.property(local.meta({ title: "Other" })).Declare("other")
                yield this.property(local).Declare("original")
            }).Declare("Public")
            yield publicType.meta({ title: "Public" })
            yield this.forall("T")
                .typeAlias(({ vars }) => vars.T.describe("Argument"))
                .Declare("Generic")
        })
        .Declare("models.ts")

    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)
    const [publicDeclaration] = [...blueprint.declarations.values()].filter(isInterfaceDeclaration)
    const generic = [...blueprint.declarations.values()]
        .filter(isTypeAliasDeclaration)
        .find(declaration => declaration.name.text === "Generic")

    expect([...blueprint.declarations.keys()]).toEqual(["Public", "Generic", "Local"])
    expect(publicDeclaration.members.map(member => member)).toMatchObject([
        {
            name: { text: "name" },
            type: { typeName: { text: "Local" } }
        },
        {
            name: { text: "other" },
            type: { typeName: { text: "Local" } }
        },
        {
            name: { text: "original" },
            type: { typeName: { text: "Local" } }
        }
    ])
    expect(generic?.typeParameters?.map(parameter => parameter.name.text)).toEqual(["T"])
    expect(generic?.type).toMatchObject({ typeName: { text: "T" } })
    expect(blueprint.declarations.get("Local")?.modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.DeclareKeyword
    ])
})

it.each([
    {
        name: "string",
        schema: z.literal("text"),
        type: {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.StringLiteral, text: "text" }
        }
    },
    {
        name: "number",
        schema: z.literal(42),
        type: {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.NumericLiteral, text: "42" }
        }
    },
    {
        name: "negative number",
        schema: z.literal(-42),
        type: {
            kind: SyntaxKind.LiteralType,
            literal: {
                kind: SyntaxKind.PrefixUnaryExpression,
                operator: SyntaxKind.MinusToken,
                operand: { kind: SyntaxKind.NumericLiteral, text: "42" }
            }
        }
    },
    {
        name: "bigint",
        schema: z.literal(42n),
        type: {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.BigIntLiteral, text: "42n" }
        }
    },
    {
        name: "negative bigint",
        schema: z.literal(-42n),
        type: {
            kind: SyntaxKind.LiteralType,
            literal: {
                kind: SyntaxKind.PrefixUnaryExpression,
                operator: SyntaxKind.MinusToken,
                operand: { kind: SyntaxKind.BigIntLiteral, text: "42n" }
            }
        }
    },
    {
        name: "true",
        schema: z.literal(true),
        type: {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.TrueKeyword }
        }
    },
    {
        name: "false",
        schema: z.literal(false),
        type: {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.FalseKeyword }
        }
    },
    {
        name: "null",
        schema: z.null(),
        type: {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.NullKeyword }
        }
    },
    {
        name: "literal null",
        schema: z.literal(null),
        type: {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.NullKeyword }
        }
    },
    {
        name: "NaN",
        schema: z.nan(),
        type: {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.NumericLiteral, text: "NaN" }
        }
    },
    {
        name: "undefined",
        schema: z.undefined(),
        type: { kind: SyntaxKind.UndefinedKeyword }
    },
    {
        name: "literal undefined",
        schema: z.literal(undefined),
        type: { kind: SyntaxKind.UndefinedKeyword }
    }
])("builds $name literal types", ({ schema, type }) => {
    const file = testWorld()
        .file(function* () {
            yield this.typeAlias(() => schema).Declare("Value")
        })
        .Declare("literals.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)

    expect(blueprint.declarations.get("Value")).toMatchObject({ type })
})

it("builds mixed literal unions and enum members without nested literal types", () => {
    const file = testWorld()
        .file(function* () {
            yield this.typeAlias(() => z.literal(["text", -1, false, null, undefined])).Declare(
                "Mixed"
            )
            yield this.typeAlias(() => z.enum(["a", "b"])).Declare("Enum")
        })
        .Declare("literals.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)

    const types = [...blueprint.declarations.values()]
        .filter(isTypeAliasDeclaration)
        .map(declaration => declaration.type)
    expect(types.map(type => type.kind)).toEqual([SyntaxKind.UnionType, SyntaxKind.UnionType])
    const [mixed, enumeration] = types.filter(isUnionTypeNode)
    expect(mixed.types.map(member => member)).toMatchObject([
        {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.StringLiteral, text: "text" }
        },
        {
            kind: SyntaxKind.LiteralType,
            literal: {
                kind: SyntaxKind.PrefixUnaryExpression,
                operator: SyntaxKind.MinusToken,
                operand: { kind: SyntaxKind.NumericLiteral, text: "1" }
            }
        },
        {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.FalseKeyword }
        },
        {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.NullKeyword }
        },
        { kind: SyntaxKind.UndefinedKeyword }
    ])
    expect(enumeration.types.map(member => member)).toMatchObject([
        {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.StringLiteral, text: "a" }
        },
        {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.StringLiteral, text: "b" }
        }
    ])
})

it.each([
    {
        name: "nullable",
        schema: z.string().nullable(),
        member: {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.NullKeyword }
        }
    },
    {
        name: "optional",
        schema: z.string().optional(),
        member: { kind: SyntaxKind.UndefinedKeyword }
    },
    {
        name: "exact optional",
        schema: z.string().exactOptional(),
        member: { kind: SyntaxKind.UndefinedKeyword }
    }
])("builds $name unions with shared literal types", ({ schema, member }) => {
    const file = testWorld()
        .file(function* () {
            yield this.typeAlias(() => schema).Declare("Value")
        })
        .Declare("literals.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)

    const [type] = [...blueprint.declarations.values()]
        .filter(isTypeAliasDeclaration)
        .map(declaration => declaration.type)
    expect(type.kind).toBe(SyntaxKind.UnionType)
    if (isUnionTypeNode(type)) {
        expect(type.types.map(member => member)).toMatchObject([
            { kind: SyntaxKind.StringKeyword },
            member
        ])
    }
})

it("builds keyof operators around resolved declaration references", () => {
    const file = testWorld()
        .file(function* () {
            const target = this.interface(function* () {
                yield this.property(z.string()).Declare("name")
            }).Declare("Target")
            yield target
            yield this.typeAlias(() => ZsKeyof.create(target)).Declare("Keys")
        })
        .Declare("keys.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)
    const [alias] = [...blueprint.declarations.values()].filter(isTypeAliasDeclaration)

    expect(alias.type).toMatchObject({
        kind: SyntaxKind.TypeOperator,
        operator: SyntaxKind.KeyOfKeyword,
        type: {
            kind: SyntaxKind.TypeReference,
            typeName: { text: "Target" }
        }
    })
})

it("builds ambient types with zero, one, and two resolved type arguments", () => {
    const file = testWorld()
        .file(function* () {
            const key = this.typeAlias(() => z.string()).Declare("Key")
            const value = this.typeAlias(() => z.number()).Declare("Value")
            yield key
            yield value
            yield this.typeAlias(() => z.date()).Declare("CalendarDate")
            yield this.typeAlias(() => z.set(value)).Declare("Values")
            yield this.typeAlias(() => z.map(key, value)).Declare("Lookup")
        })
        .Declare("ambient.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)
    const [date, set, map] = [...blueprint.declarations.values()]
        .filter(isTypeAliasDeclaration)
        .map(declaration => declaration.type)
        .filter(isTypeReferenceNode)

    expect(date.typeName).toMatchObject({ text: "Date" })
    expect(date.typeArguments).toBeUndefined()
    expect(set.typeName).toMatchObject({ text: "Set" })
    expect(set.typeArguments?.map(argument => argument)).toMatchObject([
        {
            kind: SyntaxKind.TypeReference,
            typeName: { text: "Value" }
        }
    ])
    expect(map.typeName).toMatchObject({ text: "Map" })
    expect(map.typeArguments?.map(argument => argument)).toMatchObject([
        {
            kind: SyntaxKind.TypeReference,
            typeName: { text: "Key" }
        },
        {
            kind: SyntaxKind.TypeReference,
            typeName: { text: "Value" }
        }
    ])
})

it("wraps resolved references in promise, exact optional, and nullable types", () => {
    const file = testWorld()
        .file(function* () {
            const value = this.typeAlias(() => z.object({ name: z.string() })).Declare("Value")
            yield value
            yield this.typeAlias(() => z.promise(value)).Declare("AsyncValue")
            yield this.typeAlias(() => value.exactOptional()).Declare("OptionalValue")
            yield this.typeAlias(() => value.nullable()).Declare("NullableValue")
        })
        .Declare("wrappers.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)
    const [, promise, optional, nullable] = [...blueprint.declarations.values()].filter(
        isTypeAliasDeclaration
    )

    expect(promise.type).toMatchObject({
        kind: SyntaxKind.TypeReference,
        typeName: { text: "Promise" }
    })
    if (isTypeReferenceNode(promise.type)) {
        expect(promise.type.typeArguments?.map(argument => argument)).toMatchObject([
            {
                kind: SyntaxKind.TypeReference,
                typeName: { text: "Value" }
            }
        ])
    }
    expect(optional.type.kind).toBe(SyntaxKind.UnionType)
    if (isUnionTypeNode(optional.type)) {
        expect(optional.type.types.map(member => member)).toMatchObject([
            {
                kind: SyntaxKind.TypeReference,
                typeName: { text: "Value" }
            },
            { kind: SyntaxKind.UndefinedKeyword }
        ])
    }
    expect(nullable.type.kind).toBe(SyntaxKind.UnionType)
    if (isUnionTypeNode(nullable.type)) {
        expect(nullable.type.types.map(member => member)).toMatchObject([
            {
                kind: SyntaxKind.TypeReference,
                typeName: { text: "Value" }
            },
            {
                kind: SyntaxKind.LiteralType,
                literal: { kind: SyntaxKind.NullKeyword }
            }
        ])
    }
})

it.each([false, true])("builds required and optional tuple items (rest: %s)", rest => {
    const file = testWorld()
        .file(function* () {
            const value = this.typeAlias(() => z.string()).Declare("Value")
            const tuple = z.tuple([value, value.optional()])
            yield value
            yield this.typeAlias(() => (rest ? tuple.rest(z.array(value)) : tuple)).Declare("Items")
        })
        .Declare("tuples.ts")
    const blueprint = new TsSourceBuilder({
        root: directory
    })._buildBlueprint(file)
    const [, declaration] = [...blueprint.declarations.values()].filter(isTypeAliasDeclaration)
    const type = declaration.type

    expect(type.kind).toBe(SyntaxKind.TupleType)
    if (isTupleTypeNode(type)) {
        expect(type.elements.map(element => element)).toMatchObject([
            {
                kind: SyntaxKind.TypeReference,
                typeName: { text: "Value" }
            },
            {
                kind: SyntaxKind.OptionalType,
                type: {
                    kind: SyntaxKind.TypeReference,
                    typeName: { text: "Value" }
                }
            },
            ...(rest
                ? [
                      {
                          kind: SyntaxKind.RestType,
                          type: {
                              kind: SyntaxKind.ArrayType,
                              elementType: {
                                  kind: SyntaxKind.ArrayType,
                                  elementType: {
                                      kind: SyntaxKind.TypeReference,
                                      typeName: { text: "Value" }
                                  }
                              }
                          }
                      }
                  ]
                : [])
        ])
    }
})

it.each([false, true])(
    "builds records with resolved key and value types (partial: %s)",
    partial => {
        const file = testWorld()
            .file(function* () {
                const values = this.typeAlias(() => z.array(z.number())).Declare("Values")
                const keys = z.enum(["a", "b"])
                yield values
                yield this.typeAlias(() =>
                    partial ? z.partialRecord(keys, values) : z.record(keys, values)
                ).Declare("Records")
            })
            .Declare("records.ts")
        const blueprint = new TsSourceBuilder({
            root: directory
        })._buildBlueprint(file)
        const [, declaration] = [...blueprint.declarations.values()].filter(isTypeAliasDeclaration)
        const type = declaration.type

        expect(type).toMatchObject({
            kind: SyntaxKind.TypeReference,
            typeName: { text: partial ? "Partial" : "Record" }
        })
        if (isTypeReferenceNode(type)) {
            expect(type.typeArguments).toHaveLength(partial ? 1 : 2)
            const record = partial ? type.typeArguments?.[0] : type
            expect(record).toMatchObject({
                kind: SyntaxKind.TypeReference,
                typeName: { text: "Record" }
            })
            if (record && isTypeReferenceNode(record)) {
                expect(record.typeArguments).toHaveLength(2)
                expect(record.typeArguments?.[0].kind).toBe(SyntaxKind.UnionType)
                expect(record.typeArguments?.[1]).toMatchObject({
                    kind: SyntaxKind.TypeReference,
                    typeName: { text: "Values" }
                })
            }
        }
    }
)

it.each([
    { access: "public", accessKind: SyntaxKind.PublicKeyword },
    { access: "protected", accessKind: SyntaxKind.ProtectedKeyword },
    { access: "private", accessKind: SyntaxKind.PrivateKeyword }
] as const)(
    "preserves $access property modifiers alongside readonly and optional",
    ({ access, accessKind }) => {
        const file = testWorld()
            .file(function* () {
                yield this.class(function* () {
                    yield this.property(z.string().readonly().optional())
                        .access(access)
                        .Declare("value")
                    yield this.property(z.number()).Declare("plain")
                }).Declare("Worker")
            })
            .Declare("properties.ts")
        const blueprint = new TsSourceBuilder({
            root: directory
        })._buildBlueprint(file)
        const [worker] = [...blueprint.declarations.values()].filter(isClassDeclaration)
        const [property, plain] = worker.members.filter(isPropertyDeclaration)

        expect(property.modifiers?.map(modifier => modifier.kind)).toEqual(
            accessKind === undefined
                ? [SyntaxKind.ReadonlyKeyword]
                : [accessKind, SyntaxKind.ReadonlyKeyword]
        )
        expect(property.postfixToken?.kind).toBe(SyntaxKind.QuestionToken)
        expect(property.type?.kind).toBe(SyntaxKind.StringKeyword)
        expect(plain.modifiers).toHaveLength(0)
        expect(plain.postfixToken).toBeUndefined()
    }
)

it("preserves native function inputs and output when converting to Zenesis", () => {
    const schema = z.function({
        input: z
            .tuple([z.string().describe("name"), z.number().optional().describe("count")])
            .rest(z.boolean().describe("flags")),
        output: z.array(z.string())
    })
    const file = testWorld()
        .file(function* () {
            yield this.typeAlias(() => schema).Declare("Callback")
        })
        .Declare("functions.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)
    const [type] = [...blueprint.declarations.values()]
        .filter(isTypeAliasDeclaration)
        .map(declaration => declaration.type)
        .filter(isFunctionTypeNode)

    expect(type.parameters.map(parameter => parameter)).toMatchObject([
        {
            name: { text: "name" },
            type: { kind: SyntaxKind.StringKeyword }
        },
        {
            name: { text: "count" },
            questionToken: { kind: SyntaxKind.QuestionToken },
            type: { kind: SyntaxKind.NumberKeyword }
        },
        {
            name: { text: "flags" },
            dotDotDotToken: { kind: SyntaxKind.DotDotDotToken },
            type: {
                kind: SyntaxKind.ArrayType,
                elementType: { kind: SyntaxKind.BooleanKeyword }
            }
        }
    ])
    expect(type.type).toMatchObject({
        kind: SyntaxKind.ArrayType,
        elementType: { kind: SyntaxKind.StringKeyword }
    })
})

it("uses explicit metadata names for required, optional, and rest parameters", () => {
    const schema = z.function({
        input: z
            .tuple([
                z.string().meta({
                    name: "source",
                    description: "other: the source value"
                }),
                z.number().optional().meta({ name: "count" })
            ])
            .rest(
                z.boolean().meta({
                    name: "flags",
                    description: "other: additional flags"
                })
            ),
        output: z.void()
    })
    const file = testWorld()
        .file(function* () {
            yield this.typeAlias(() => schema).Declare("Callback")
        })
        .Declare("metadata.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)
    const [type] = [...blueprint.declarations.values()]
        .filter(isTypeAliasDeclaration)
        .map(declaration => declaration.type)
        .filter(isFunctionTypeNode)

    expect(type.parameters.map(parameter => parameter)).toMatchObject([
        {
            name: { text: "source" },
            type: { kind: SyntaxKind.StringKeyword }
        },
        {
            name: { text: "count" },
            questionToken: { kind: SyntaxKind.QuestionToken },
            type: { kind: SyntaxKind.NumberKeyword }
        },
        {
            name: { text: "flags" },
            dotDotDotToken: { kind: SyntaxKind.DotDotDotToken },
            type: {
                kind: SyntaxKind.ArrayType,
                elementType: { kind: SyntaxKind.BooleanKeyword }
            }
        }
    ])
})

it("preserves default parameter names and array-valued rest elements", () => {
    const schema = z.function({
        input: z.tuple([z.string(), z.number().optional()]).rest(z.array(z.boolean())),
        output: z.void()
    })
    const file = testWorld()
        .file(function* () {
            yield this.typeAlias(() => schema).Declare("Callback")
        })
        .Declare("parameters.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)
    const [type] = [...blueprint.declarations.values()]
        .filter(isTypeAliasDeclaration)
        .map(declaration => declaration.type)
        .filter(isFunctionTypeNode)

    expect(type.parameters.map(parameter => parameter)).toMatchObject([
        {
            name: { text: "arg0" },
            type: { kind: SyntaxKind.StringKeyword }
        },
        {
            name: { text: "arg1" },
            questionToken: { kind: SyntaxKind.QuestionToken },
            type: { kind: SyntaxKind.NumberKeyword }
        },
        {
            name: { text: "arg2" },
            dotDotDotToken: { kind: SyntaxKind.DotDotDotToken },
            type: {
                kind: SyntaxKind.ArrayType,
                elementType: {
                    kind: SyntaxKind.ArrayType,
                    elementType: { kind: SyntaxKind.BooleanKeyword }
                }
            }
        }
    ])
})

it("preserves type-variable modifiers, constraints, and defaults", () => {
    const file = testWorld()
        .file(function* () {
            yield this.forall("T")
                .where("T", variable =>
                    variable
                        .const(true)
                        .variance("inout")
                        .extends(z.string())
                        .default(z.literal("fallback"))
                )
                .typeAlias(({ vars }) => z.array(vars.T))
                .Declare("Modified")
            yield this.forall("U")
                .typeAlias(({ vars }) => vars.U)
                .Declare("Plain")
        })
        .Declare("generics.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)
    const [modified, plain] = [...blueprint.declarations.values()].filter(isTypeAliasDeclaration)
    const parameter = modified.typeParameters?.[0]

    expect(parameter?.modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.ConstKeyword,
        SyntaxKind.InKeyword,
        SyntaxKind.OutKeyword
    ])
    expect(parameter?.constraint?.kind).toBe(SyntaxKind.StringKeyword)
    expect(parameter?.defaultType).toMatchObject({
        kind: SyntaxKind.LiteralType,
        literal: { text: "fallback" }
    })
    expect(plain.typeParameters?.[0].modifiers).toHaveLength(0)
    expect(plain.typeParameters?.[0].constraint).toBeUndefined()
    expect(plain.typeParameters?.[0].defaultType).toBeUndefined()
})

it("preserves resolved types through nested readonly wrappers", () => {
    const file = testWorld()
        .file(function* () {
            yield this.typeAlias(() => z.array(z.string()).readonly().readonly()).Declare("Values")
        })
        .Declare("readonly.ts")
    const blueprint = new TsSourceBuilder({ root: directory })._buildBlueprint(file)
    const [outer] = [...blueprint.declarations.values()]
        .filter(isTypeAliasDeclaration)
        .map(declaration => declaration.type)
        .filter(isTypeReferenceNode)
    const inner = outer.typeArguments?.[0]

    expect(outer.typeName).toMatchObject({ text: "Readonly" })
    expect(inner).toMatchObject({
        kind: SyntaxKind.TypeReference,
        typeName: { text: "Readonly" }
    })
    if (inner && isTypeReferenceNode(inner)) {
        expect(inner.typeArguments?.[0]).toMatchObject({
            kind: SyntaxKind.ArrayType,
            elementType: { kind: SyntaxKind.StringKeyword }
        })
    }
})

it.each([
    {
        state: null,
        readonlyKind: undefined,
        optionalKind: undefined
    },
    {
        state: "normal",
        readonlyKind: SyntaxKind.ReadonlyKeyword,
        optionalKind: SyntaxKind.QuestionToken
    },
    {
        state: "+",
        readonlyKind: SyntaxKind.PlusToken,
        optionalKind: SyntaxKind.PlusToken
    },
    {
        state: "-",
        readonlyKind: SyntaxKind.MinusToken,
        optionalKind: SyntaxKind.MinusToken
    }
] as const)(
    "builds mapped types with $state modifiers and resolved mapping types",
    ({ state, readonlyKind, optionalKind }) => {
        const mapped = ZsMapped.create("K")
            .in(z.enum(["left", "right"]))
            .as(() => z.literal("remapped"))
            .to(key => z.array(key))
            .modify("readonly", state)
            .modify("optional", state)
        const file = testWorld()
            .file(function* () {
                yield this.typeAlias(() => mapped).Declare("Mapped")
            })
            .Declare("mapped.ts")
        const blueprint = new TsSourceBuilder({
            root: directory
        })._buildBlueprint(file)
        const [type] = [...blueprint.declarations.values()]
            .filter(isTypeAliasDeclaration)
            .map(declaration => declaration.type)
            .filter(isMappedTypeNode)

        expect(type.readonlyToken?.kind).toBe(readonlyKind)
        expect(type.questionToken?.kind).toBe(optionalKind)
        expect(type.typeParameter).toMatchObject({
            name: { text: "K" },
            constraint: { kind: SyntaxKind.UnionType }
        })
        expect(type.nameType).toMatchObject({
            kind: SyntaxKind.LiteralType,
            literal: { text: "remapped" }
        })
        expect(type.type).toMatchObject({
            kind: SyntaxKind.ArrayType,
            elementType: {
                kind: SyntaxKind.TypeReference,
                typeName: { text: "K" }
            }
        })
    }
)
