import { jest } from "@jest/globals"
import { TypeDeclContext } from "@lib/declarations/type-decl-context"
import { NodeMap } from "@lib/utils/node-map"
import { tf } from "@lib/utils/tf"
import {
    SyntaxKind,
    isHeritageClause,
    isTypeAliasDeclaration,
    type ClassDeclaration,
    type InterfaceDeclaration,
    type Node,
    type TypeAliasDeclaration,
    type TypeReferenceNode
} from "@typescript/native/ast"
import {
    ModuleScopedFactory,
    ZsClass,
    ZsClassBody,
    ZsDeclConstructor,
    ZsDeclMethod,
    ZsDeclProperty,
    ZsEnum,
    ZsFunction,
    ZsGeneric,
    ZsImplements,
    ZsIndexer,
    ZsInterface,
    ZsTypeAlias,
    ZsTypeVar,
    type ZsMonoLike,
    type ZsReferableTypeLike
} from "@zenesis/schema"
import { z } from "zod"

const missing = jest.fn<(schema: ZsReferableTypeLike) => TypeReferenceNode>()
let context: TypeDeclContext

function reference(name: string) {
    return tf.createTypeReferenceNode(tf.createIdentifier(name))
}

function createDeclaration(
    kind: "alias" | "class" | "interface",
    type: ZsMonoLike
) {
    if (kind === "alias") {
        return ZsTypeAlias.create("Container", () => type)
    }
    const body = ZsClassBody.create(() => [
        ZsDeclProperty.create("value", type)
    ])
    return kind === "class"
        ? ZsClass.create("Container", body)
        : ZsInterface.create("Container", body)
}

beforeEach(() => {
    missing.mockReset().mockImplementation(() => {
        throw new Error("Unexpected declaration reference")
    })
    context = new TypeDeclContext(NodeMap.create(missing))
})

afterEach(() => {
    jest.restoreAllMocks()
})

it("shares replacement reference maps with declarations and child contexts", () => {
    const dependency = ZsTypeAlias.create("Value", () => z.string())
    const alias = ZsTypeAlias.create("Values", () => z.array(dependency))
    const original = reference("Original")
    const replacement = reference("Replacement")
    const bound = context.create(
        NodeMap.create(missing).set(dependency, original)
    )
    const recreated = bound.create(
        NodeMap.create(missing).set(dependency, replacement)
    )

    const first: TypeAliasDeclaration = bound.convert([], alias)
    const second: TypeAliasDeclaration = recreated.convert([], alias)

    expect(first.type).toMatchObject({
        kind: SyntaxKind.ArrayType,
        elementType: original
    })
    expect(second.type).toMatchObject({
        kind: SyntaxKind.ArrayType,
        elementType: replacement
    })
    expect(recreated.createExpressionContext().recurse(dependency)).toBe(
        replacement
    )
    expect(
        recreated
            .createMemberContext()
            .convert(ZsDeclProperty.create("value", dependency))[0].type
    ).toBe(replacement)
    expect(missing).not.toHaveBeenCalled()
})

it("preserves export modifiers and marks abstract classes as ambient", () => {
    const clss = new ModuleScopedFactory()
        .Class("Worker", function* () {
            yield this.Property("enabled", z.boolean())
        })
        .abstract()
    const exported = tf.createToken(SyntaxKind.ExportKeyword)

    const declaration: ClassDeclaration = context.convert([exported], clss)

    expect(declaration.kind).toBe(SyntaxKind.ClassDeclaration)
    expect(declaration.name).toMatchObject({ text: "Worker" })
    expect(declaration.modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.ExportKeyword,
        SyntaxKind.DeclareKeyword,
        SyntaxKind.AbstractKeyword
    ])
    expect(declaration.modifiers?.[0]).toBe(exported)
    expect(declaration.members).toHaveLength(1)
})

it.each(["alias", "class", "interface"] as const)(
    "binds dependent generic variables before converting a %s declaration",
    kind => {
        const dependency = ZsTypeAlias.create("Value", () => z.string())
        const resolved = reference("ResolvedValue")
        const scoped = context.create(
            NodeMap.create(missing).set(dependency, resolved)
        )
        const first = ZsTypeVar.create("T")
            .extends(dependency)
            .default(dependency)
        const second = ZsTypeVar.create("U")
            .extends(first.arg)
            .default(first.arg)
        const generic = ZsGeneric.create(
            createDeclaration(kind, z.array(second.arg)),
            [first, second]
        )

        const declaration:
            | TypeAliasDeclaration
            | ClassDeclaration
            | InterfaceDeclaration = scoped.convert(
            [tf.createToken(SyntaxKind.ExportKeyword)],
            generic
        )

        expect(declaration.kind).toBe(
            kind === "alias"
                ? SyntaxKind.TypeAliasDeclaration
                : kind === "class"
                  ? SyntaxKind.ClassDeclaration
                  : SyntaxKind.InterfaceDeclaration
        )
        expect(declaration.name).toMatchObject({ text: "Container" })
        expect(declaration.modifiers?.map(modifier => modifier.kind)).toEqual([
            SyntaxKind.ExportKeyword,
            SyntaxKind.DeclareKeyword
        ])
        expect(
            declaration.typeParameters?.map(parameter => parameter.name)
        ).toMatchObject([{ text: "T" }, { text: "U" }])
        expect(declaration.typeParameters?.[0].constraint).toBe(resolved)
        expect(declaration.typeParameters?.[0].defaultType).toBe(resolved)
        expect(declaration.typeParameters?.[1].constraint).toMatchObject({
            typeName: { text: "T" }
        })
        expect(declaration.typeParameters?.[1].defaultType).toBe(
            declaration.typeParameters?.[1].constraint
        )
        const expectedType = {
            kind: SyntaxKind.ArrayType,
            elementType: { typeName: { text: "U" } }
        }
        if (isTypeAliasDeclaration(declaration)) {
            expect(declaration.type).toMatchObject(expectedType)
        } else {
            expect(declaration.members).toHaveLength(1)
            expect(declaration.members[0]).toMatchObject({
                kind:
                    kind === "class"
                        ? SyntaxKind.PropertyDeclaration
                        : SyntaxKind.PropertySignature,
                name: { text: "value" },
                type: expectedType
            })
        }
        expect(missing).not.toHaveBeenCalled()
    }
)

it("separates ordered interface heritage from its own member signatures", () => {
    const factory = new ModuleScopedFactory()
    const first = factory.Interface("First", function* () {
        yield this.Property("inheritedFirst", z.string())
    })
    const second = factory.Interface("Second", function* () {
        yield this.Property("inheritedSecond", z.number())
    })
    const iface = factory.Interface("Combined", function* () {
        yield this.Property("own", z.boolean())
        yield this.Extends(second)
        yield this.Extends(first)
    })
    const scoped = context.create(
        NodeMap.create(missing)
            .set(first, reference("ResolvedFirst"))
            .set(second, reference("ResolvedSecond"))
    )

    const declaration: InterfaceDeclaration = scoped.convert([], iface)

    expect(declaration.heritageClauses?.map(clause => clause.token)).toEqual([
        SyntaxKind.ExtendsKeyword,
        SyntaxKind.ExtendsKeyword
    ])
    expect(
        declaration.heritageClauses?.map(clause => clause.types[0])
    ).toMatchObject([
        { expression: { text: "ResolvedSecond" } },
        { expression: { text: "ResolvedFirst" } }
    ])
    expect(declaration.members.map(member => member)).toMatchObject([
        {
            kind: SyntaxKind.PropertySignature,
            name: { text: "own" },
            type: { kind: SyntaxKind.BooleanKeyword }
        }
    ])
    expect(missing).not.toHaveBeenCalled()
})

it("collects inherited properties, methods, and indexers without constructors", () => {
    const factory = new ModuleScopedFactory()
    const property = ZsDeclProperty.create("inherited", z.string())
    const method = ZsDeclMethod.create("run", [
        ZsFunction.create(z.string()).returns(z.number())
    ])
    const indexer = ZsIndexer.create(z.string(), z.number())
    const base = factory.Class("Base", function* () {
        yield ZsDeclConstructor.create(z.tuple([z.string()]))
        yield property
        yield method
        yield indexer
    })
    const own = ZsDeclProperty.create("own", z.boolean())
    const middle = factory.Interface("Middle", function* () {
        yield own
        yield this.Extends(base)
    })

    const inherited = [
        ...context.getAutoProperties(ZsImplements.create(middle))
    ]

    expect(inherited).toEqual([own, property, method, indexer])
    expect(missing).not.toHaveBeenCalled()
})

it("sorts heritage before members while retaining stable order within each group", () => {
    const factory = new ModuleScopedFactory()
    const base = factory.Class("Base", function* () {})
    const first = factory.Interface("First", function* () {
        yield this.Property("first", z.string())
        yield this.Indexer(z.string(), z.number())
    })
    const second = factory.Interface("Second", function* () {
        yield this.Property("second", z.number())
    })
    const body = ZsClassBody.create(() => [
        ZsDeclProperty.create("own", z.boolean()),
        ZsImplements.create(first),
        ZsImplements.create(base, "extend"),
        ZsImplements.create(second),
        ZsDeclMethod.create("finish", [ZsFunction.create().returns(z.void())])
    ])
    const scoped = context.create(
        NodeMap.create(missing)
            .set(base, reference("ResolvedBase"))
            .set(first, reference("ResolvedFirst"))
            .set(second, reference("ResolvedSecond"))
    )

    const converted: Node[] = [...scoped.convertClassBody(body)]
    const heritage = converted.filter(isHeritageClause)

    expect(converted.map(node => node.kind)).toEqual([
        SyntaxKind.HeritageClause,
        SyntaxKind.HeritageClause,
        SyntaxKind.HeritageClause,
        SyntaxKind.PropertyDeclaration,
        SyntaxKind.PropertyDeclaration,
        SyntaxKind.IndexSignature,
        SyntaxKind.PropertyDeclaration,
        SyntaxKind.MethodDeclaration
    ])
    expect(heritage.map(clause => clause.token)).toEqual([
        SyntaxKind.ExtendsKeyword,
        SyntaxKind.ImplementsKeyword,
        SyntaxKind.ImplementsKeyword
    ])
    expect(heritage.map(clause => clause.types[0])).toMatchObject([
        { expression: { text: "ResolvedBase" } },
        { expression: { text: "ResolvedFirst" } },
        { expression: { text: "ResolvedSecond" } }
    ])
    expect(converted.slice(3)).toMatchObject([
        { name: { text: "own" } },
        { name: { text: "first" } },
        { kind: SyntaxKind.IndexSignature },
        { name: { text: "second" } },
        { name: { text: "finish" } }
    ])
    expect(missing).not.toHaveBeenCalled()
})

it("caches flattened member conversions across repeated body iteration", () => {
    const members = context.createMemberContext()
    jest.spyOn(context, "createMemberContext").mockReturnValue(members)
    const convert = jest.spyOn(members, "convert")
    const body = ZsClassBody.create(() => [
        ZsDeclProperty.create("value", z.string()),
        ZsDeclMethod.create("run", [
            ZsFunction.create(z.string()).returns(z.number()),
            ZsFunction.create(z.number()).returns(z.string())
        ])
    ])
    const converted = context.convertClassBody(body)

    const first: Node[] = [...converted]
    const second: Node[] = [...converted]

    expect(first.map(node => node.kind)).toEqual([
        SyntaxKind.PropertyDeclaration,
        SyntaxKind.MethodDeclaration,
        SyntaxKind.MethodDeclaration
    ])
    expect(second).toHaveLength(first.length)
    first.forEach((node, index) => expect(second[index]).toBe(node))
    expect(convert).toHaveBeenCalledTimes(2)
})

it("deduplicates diamond inheritance and lets explicit methods override properties", () => {
    const factory = new ModuleScopedFactory()
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const other = ZsFunction.create(z.number()).returns(z.string())
    const root = factory.Interface("Root", function* () {
        yield this.Property("shared", z.boolean())
        yield this.Method("inherited", [fn, other])
        yield this.Property("override", fn)
    })
    const left = factory.Interface("Left", function* () {
        yield this.Extends(root)
        yield this.Property("left", z.string())
    })
    const right = factory.Interface("Right", function* () {
        yield this.Extends(root)
        yield this.Property("right", z.string())
    })
    const clss = factory.Class("Worker", function* () {
        yield this.AutoImplements(left)
        yield this.AutoImplements(right)
        yield this.Method("override", fn)
    })
    const scoped = context.create(
        NodeMap.create(missing)
            .set(left, reference("Left"))
            .set(right, reference("Right"))
    )

    const declaration: ClassDeclaration = scoped.convert([], clss)

    expect(declaration.heritageClauses).toHaveLength(2)
    expect(declaration.members.map(member => member)).toMatchObject([
        { kind: SyntaxKind.PropertyDeclaration, name: { text: "shared" } },
        { kind: SyntaxKind.MethodDeclaration, name: { text: "inherited" } },
        { kind: SyntaxKind.MethodDeclaration, name: { text: "inherited" } },
        { kind: SyntaxKind.PropertyDeclaration, name: { text: "left" } },
        { kind: SyntaxKind.PropertyDeclaration, name: { text: "right" } },
        { kind: SyntaxKind.MethodDeclaration, name: { text: "override" } }
    ])
    expect(missing).not.toHaveBeenCalled()
})

it.each([
    {
        kind: "enum",
        declaration: ZsEnum.create("Choice", { First: "first" }),
        message: "Enums not implemented"
    },
    {
        kind: "value",
        declaration: new ModuleScopedFactory().Const("value", z.string()),
        message: "Values not implemented"
    }
])(
    "rejects unimplemented $kind declarations explicitly",
    ({ declaration, message }) => {
        expect(() => context.convert([], declaration)).toThrow(
            expect.objectContaining({
                code: "zenesis/NotImplemented",
                message
            })
        )
    }
)

it.each(["alias", "class", "interface"] as const)(
    "propagates reference failures from %s declaration bodies",
    kind => {
        const dependency = ZsTypeAlias.create("Value", () => z.string())
        const error = new Error("Cannot resolve Value")
        missing.mockImplementation(() => {
            throw error
        })
        const declaration = createDeclaration(kind, z.array(dependency))

        expect(() => context.convert([], declaration)).toThrow(error)
        expect(missing).toHaveBeenCalledWith(dependency)
    }
)

it("stops before converting a generic body when its constraint cannot resolve", () => {
    const dependency = ZsTypeAlias.create("Value", () => z.string())
    const error = new Error("Cannot resolve constraint")
    missing.mockImplementation(() => {
        throw error
    })
    const definition = jest.fn(() => z.string())
    const generic = ZsGeneric.create(
        ZsTypeAlias.create("Generic", definition),
        [ZsTypeVar.create("T").extends(dependency)]
    )
    definition.mockClear()

    expect(() => context.convert([], generic)).toThrow(error)
    expect(definition).not.toHaveBeenCalled()
    expect(missing).toHaveBeenCalledWith(dependency)
})
