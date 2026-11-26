import { testOwner } from "./test-owner.js"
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
    DeclarationFactory,
    ZsClass,
    ZsConstructor,
    ZsMethod,
    ZsProperty,
    ZsEnum,
    ZsFunction,
    ZsGenericClass,
    ZsGenericInterface,
    ZsGenericTypeAlias,
    ZsIndexer,
    ZsInterface,
    ZsTypeAlias,
    ZsTypeVar,
    type $ZsMonoLike,
    type ZsReferableTypeLike
} from "@zenesis/schema"
import { z } from "zod"

const missing = jest.fn<(schema: ZsReferableTypeLike) => TypeReferenceNode>()
let context: TypeDeclContext

function reference(name: string) {
    return tf.createTypeReferenceNode(tf.createIdentifier(name))
}

function createDeclaration(kind: "alias" | "class" | "interface", type: $ZsMonoLike) {
    if (kind === "alias") {
        return ZsTypeAlias.create(() => type).Declare("Container", testOwner)
    }
    const producer = function* (this: any) {
        yield this.property(type).Declare("value")
    }
    return kind === "class"
        ? ZsClass.create(producer).Declare("Container", testOwner)
        : ZsInterface.create(producer).Declare("Container", testOwner)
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

it("emits classlike declarations without resolving their validators", () => {
    const factory = new DeclarationFactory(testOwner)
    const generic = factory.forall("T")
    const declarations = [
        factory.class(() => []).Declare("PlainClass"),
        factory.interface(() => []).Declare("PlainInterface"),
        generic.class(() => []).Declare("GenericClass"),
        generic.interface(() => []).Declare("GenericInterface")
    ]
    for (const declaration of declarations) {
        const resolveValidator = jest.spyOn(declaration.body, "resolveValidator")
        expect(context.convert([], declaration).name.text).toBe(declaration.def.name)
        expect(resolveValidator).not.toHaveBeenCalled()
    }
})

it("shares replacement reference maps with declarations and child contexts", () => {
    const dependency = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
    const alias = ZsTypeAlias.create(() => z.array(dependency)).Declare("Values", testOwner)
    const original = reference("Original")
    const replacement = reference("Replacement")
    const bound = context.create(NodeMap.create(missing).set(dependency, original))
    const recreated = bound.create(NodeMap.create(missing).set(dependency, replacement))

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
    expect(recreated.createExpressionContext().recurse(dependency)).toBe(replacement)
    expect(
        recreated
            .createMemberContext()
            .convert(ZsProperty.create(dependency).Declare("value", testOwner))[0].type
    ).toBe(replacement)
    expect(missing).not.toHaveBeenCalled()
})

it("preserves export modifiers and marks abstract classes as ambient", () => {
    const clss = new DeclarationFactory(testOwner)
        .class(function* () {
            yield this.property(z.boolean()).Declare("enabled")
        })
        .abstract(true)
        .Declare("Worker")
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
        const dependency = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
        const resolved = reference("ResolvedValue")
        const scoped = context.create(NodeMap.create(missing).set(dependency, resolved))
        const first = ZsTypeVar.create("T").extends(dependency).default(dependency)
        const second = ZsTypeVar.create("U").extends(first.arg).default(first.arg)
        const vars: [typeof first, typeof second] = [first, second]
        const generic =
            kind === "alias"
                ? ZsGenericTypeAlias.create(vars, () => z.array(second.arg)).Declare(
                      "Container",
                      testOwner
                  )
                : kind === "class"
                  ? ZsGenericClass.create(vars, function* () {
                        yield this.property(z.array(second.arg)).Declare("value")
                    }).Declare("Container", testOwner)
                  : ZsGenericInterface.create(vars, function* () {
                        yield this.property(z.array(second.arg)).Declare("value")
                    }).Declare("Container", testOwner)

        const declaration: TypeAliasDeclaration | ClassDeclaration | InterfaceDeclaration =
            scoped.convert([tf.createToken(SyntaxKind.ExportKeyword)], generic)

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
        expect(declaration.typeParameters?.map(parameter => parameter.name)).toMatchObject([
            { text: "T" },
            { text: "U" }
        ])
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
    const factory = new DeclarationFactory(testOwner)
    const first = factory
        .interface(function* () {
            yield this.property(z.string()).Declare("inheritedFirst")
        })
        .Declare("First")
    const second = factory
        .interface(function* () {
            yield this.property(z.number()).Declare("inheritedSecond")
        })
        .Declare("Second")
    const iface = factory
        .interface(function* () {
            yield this.property(z.boolean()).Declare("own")
        })
        .extends(second, first)
        .Declare("Combined")
    const scoped = context.create(
        NodeMap.create(missing)
            .set(first, reference("ResolvedFirst"))
            .set(second, reference("ResolvedSecond"))
    )

    const declaration: InterfaceDeclaration = scoped.convert([], iface)

    expect(declaration.heritageClauses?.map(clause => clause.token)).toEqual([
        SyntaxKind.ExtendsKeyword
    ])
    expect([...(declaration.heritageClauses?.[0].types ?? [])]).toMatchObject([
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

it("caches flattened member conversions across repeated body iteration", () => {
    const members = context.createMemberContext()
    jest.spyOn(context, "createMemberContext").mockReturnValue(members)
    const convert = jest.spyOn(members, "convert")
    const body = ZsClass.create(function* () {
        yield this.property(z.string()).Declare("value")
        yield this.method([
            ZsFunction.create(z.string()).returns(z.number()),
            ZsFunction.create(z.number()).returns(z.string())
        ]).Declare("run")
    }).Declare("Body", testOwner).body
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

it.each([
    {
        kind: "enum",
        declaration: ZsEnum.create({ First: "first" }).Declare("Choice", testOwner),
        message: "Enums not implemented"
    },
    {
        kind: "value",
        declaration: new DeclarationFactory(testOwner).const(z.string()).Declare("value"),
        message: "Values not implemented"
    }
])("rejects unimplemented $kind declarations explicitly", ({ declaration, message }) => {
    expect(() => context.convert([], declaration)).toThrow(
        expect.objectContaining({
            code: "zenesis/NotImplemented",
            message
        })
    )
})

it.each(["alias", "class", "interface"] as const)(
    "propagates reference failures from %s declaration bodies",
    kind => {
        const dependency = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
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
    const dependency = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
    const error = new Error("Cannot resolve constraint")
    missing.mockImplementation(() => {
        throw error
    })
    const definition = jest.fn(() => z.string())
    const generic = ZsGenericTypeAlias.create(
        [ZsTypeVar.create("T").extends(dependency)],
        definition
    ).Declare("Generic", testOwner)
    definition.mockClear()

    expect(() => context.convert([], generic)).toThrow(error)
    expect(definition).not.toHaveBeenCalled()
    expect(missing).toHaveBeenCalledWith(dependency)
})
