import {
    _createExactOptional,
    _createKeyOfNode,
    _createMappedTypeNode,
    _createNullable,
    _createParameter,
    _createRestParameter,
    _createTupleItem,
    _createTupleRest,
    _createTypeParameter
} from "@lib/utils/create-nodes"
import { tf } from "@lib/utils/tf"
import {
    SyntaxKind,
    isArrayTypeNode,
    isOptionalTypeNode
} from "@typescript/native/ast"
import { ZsMappedKeyRef, ZsTypeVar } from "@zenesis/schema"
import { z } from "zod"

const source = tf.createTypeReferenceNode(tf.createIdentifier("Source"))

it.each([
    {
        name: "exact optional",
        create: _createExactOptional,
        member: { kind: SyntaxKind.UndefinedKeyword }
    },
    {
        name: "nullable",
        create: _createNullable,
        member: {
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.NullKeyword }
        }
    }
])(
    "adds the $name member without flattening the input union",
    ({ create, member }) => {
        const input = tf.createUnionTypeNode([
            tf.createKeywordTypeNode(SyntaxKind.StringKeyword),
            tf.createKeywordTypeNode(SyntaxKind.NumberKeyword)
        ])
        const union = create(input)

        expect(union.types).toHaveLength(2)
        expect(union.types[0]).toBe(input)
        expect(union.types[1]).toMatchObject(member)
    }
)

it("applies keyof to the resolved input type", () => {
    const node = _createKeyOfNode(source)

    expect(node.operator).toBe(SyntaxKind.KeyOfKeyword)
    expect(node.type).toBe(source)
})

it.each([
    {
        modifiers: { readonly: null, optional: null },
        readonlyKind: undefined,
        optionalKind: undefined
    },
    {
        modifiers: { readonly: "normal", optional: "+" },
        readonlyKind: SyntaxKind.ReadonlyKeyword,
        optionalKind: SyntaxKind.PlusToken
    },
    {
        modifiers: { readonly: "+", optional: "-" },
        readonlyKind: SyntaxKind.PlusToken,
        optionalKind: SyntaxKind.MinusToken
    },
    {
        modifiers: { readonly: "-", optional: "normal" },
        readonlyKind: SyntaxKind.MinusToken,
        optionalKind: SyntaxKind.QuestionToken
    }
] as const)(
    "preserves resolved mapping types and independent modifiers: $modifiers",
    ({ modifiers, readonlyKind, optionalKind }) => {
        const constraintType = tf.createKeywordTypeNode(
            SyntaxKind.StringKeyword
        )
        const nameType = tf.createTypeReferenceNode(tf.createIdentifier("Name"))
        const valueType = tf.createArrayTypeNode(source)
        const node = _createMappedTypeNode({
            typeVar: ZsMappedKeyRef.create("K", z.string()),
            constraintType,
            nameType,
            valueType,
            modifiers
        })

        expect(node.typeParameter.name.text).toBe("K")
        expect(node.typeParameter.constraint).toBe(constraintType)
        expect(node.nameType).toBe(nameType)
        expect(node.type).toBe(valueType)
        expect(node.readonlyToken?.kind).toBe(readonlyKind)
        expect(node.questionToken?.kind).toBe(optionalKind)
    }
)

it.each([false, true])(
    "creates a named parameter with its resolved type (optional: %s)",
    optional => {
        const token = optional
            ? tf.createToken(SyntaxKind.QuestionToken)
            : undefined
        const node = _createParameter("value", source, token)

        expect(node.name).toMatchObject({ text: "value" })
        expect(node.type).toBe(source)
        expect(node.questionToken).toBe(token)
        expect(node.dotDotDotToken).toBeUndefined()
        expect(node.initializer).toBeUndefined()
    }
)

it("wraps array-valued rest parameter elements in one additional array", () => {
    const element = tf.createArrayTypeNode(source)
    const node = _createRestParameter("values", element)

    expect(node.name).toMatchObject({ text: "values" })
    expect(node.dotDotDotToken?.kind).toBe(SyntaxKind.DotDotDotToken)
    expect(node.questionToken).toBeUndefined()
    expect(node.type?.kind).toBe(SyntaxKind.ArrayType)
    if (node.type && isArrayTypeNode(node.type)) {
        expect(node.type.elementType).toBe(element)
    }
})

it("uses resolved constraints/defaults and preserves type-variable modifiers", () => {
    const variable = ZsTypeVar.create("T").const(true).variance("inout")
    const constraint = tf.createKeywordTypeNode(SyntaxKind.StringKeyword)
    const defaultType = tf.createKeywordTypeNode(SyntaxKind.NeverKeyword)
    const node = _createTypeParameter(variable, constraint, defaultType)
    const plain = _createTypeParameter(ZsTypeVar.create("U"))

    expect(node.name.text).toBe("T")
    expect(node.modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.ConstKeyword,
        SyntaxKind.InKeyword,
        SyntaxKind.OutKeyword
    ])
    expect(node.constraint).toBe(constraint)
    expect(node.defaultType).toBe(defaultType)
    expect(plain.name.text).toBe("U")
    expect(plain.modifiers).toHaveLength(0)
    expect(plain.constraint).toBeUndefined()
    expect(plain.defaultType).toBeUndefined()
})

it.each([false, true])(
    "preserves resolved tuple items (optional: %s)",
    optional => {
        const node = _createTupleItem(
            source,
            optional ? tf.createToken(SyntaxKind.QuestionToken) : undefined
        )

        if (optional) {
            expect(node.kind).toBe(SyntaxKind.OptionalType)
            if (isOptionalTypeNode(node)) {
                expect(node.type).toBe(source)
            }
        } else {
            expect(node).toBe(source)
        }
    }
)

it("wraps array-valued tuple rest elements in one additional array", () => {
    const element = tf.createArrayTypeNode(source)
    const node = _createTupleRest(element)

    expect(node.kind).toBe(SyntaxKind.RestType)
    expect(node.type.kind).toBe(SyntaxKind.ArrayType)
    if (isArrayTypeNode(node.type)) {
        expect(node.type.elementType).toBe(element)
    }
})
