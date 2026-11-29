import {
    IndexSignatureDeclaration,
    MappedTypeNode,
    ParameterDeclaration,
    QuestionToken,
    RestTypeNode,
    SyntaxKind,
    TemplateLiteralTypeSpan,
    TokenFlags,
    TypeNode,
    TypeOperatorNode,
    TypeParameterDeclaration,
    LiteralTypeNode,
    TemplateLiteralTypeNode,
    UnionTypeNode
} from "@typescript/native/ast"
import { ZsMapped, ZsTypeVar } from "@zenesis/schema"
import { _createLiteralNode } from "./create-literal-node.js"
import { tf } from "./tf.js"
import { getOptional, getReadonly, getTypeVarModifiers } from "./tokens.js"

export function _createExactOptional(type: TypeNode): UnionTypeNode {
    return tf.createUnionTypeNode([type, _createLiteralNode(undefined)])
}

export function _createKeyOfNode(type: TypeNode): TypeOperatorNode {
    return tf.createTypeOperatorNode(SyntaxKind.KeyOfKeyword, type)
}

export function _createMappedTypeNode({
    constraintType,
    nameType,
    valueType,
    typeVar,
    modifiers
}: {
    constraintType: TypeNode
    /** The `as` clause; omitted when undefined. */
    nameType: TypeNode | undefined
    valueType: TypeNode
    typeVar: ZsMapped["def"]["var"]
    modifiers: ZsMapped["def"]["modifiers"]
}): MappedTypeNode {
    const typeParameter = tf.createTypeParameterDeclaration(
        undefined,
        tf.createIdentifier(typeVar.def.name),
        constraintType
    )
    return tf.createMappedTypeNode(
        getReadonly(modifiers.readonly),
        typeParameter,
        nameType,
        getOptional(modifiers.optional),
        valueType,
        undefined
    )
}

export function _createStringIndexSignature(valueType: TypeNode): IndexSignatureDeclaration {
    return tf.createIndexSignatureDeclaration(
        undefined,
        [
            tf.createParameterDeclaration(
                undefined,
                undefined,
                tf.createIdentifier("key"),
                undefined,
                tf.createKeywordTypeNode(SyntaxKind.StringKeyword)
            )
        ],
        valueType
    )
}

export function _createNullable(type: TypeNode): UnionTypeNode {
    return tf.createUnionTypeNode([type, _createLiteralNode(null)])
}

export function _createParameter(
    name: string,
    type: TypeNode,
    optional?: QuestionToken
): ParameterDeclaration {
    return tf.createParameterDeclaration(
        undefined,
        undefined,
        tf.createIdentifier(name),
        optional,
        type,
        undefined
    )
}

export function _createRestParameter(name: string, type: TypeNode): ParameterDeclaration {
    return tf.createParameterDeclaration(
        undefined,
        tf.createToken(SyntaxKind.DotDotDotToken),
        tf.createIdentifier(name),
        undefined,
        tf.createArrayTypeNode(type)
    )
}

export function _createTypeParameter(
    typeVar: ZsTypeVar,
    constraint?: TypeNode,
    defaultType?: TypeNode
): TypeParameterDeclaration {
    return tf.createTypeParameterDeclaration(
        getTypeVarModifiers(typeVar),
        tf.createIdentifier(typeVar.def.name),
        constraint,
        undefined,
        defaultType
    )
}

export function _createTupleItem(type: TypeNode, optional?: QuestionToken): TypeNode {
    return optional ? tf.createOptionalTypeNode(type) : type
}

export function _createTupleRest(type: TypeNode): RestTypeNode {
    return tf.createRestTypeNode(tf.createArrayTypeNode(type))
}

export type _TemplatePart = string | TypeNode

function escapeTemplateText(text: string): string {
    return text.replace(/\\|`|\$\{/g, match => `\\${match}`)
}

/**
 * Creates a template literal type from a sequence of literal text and type parts. Adjacent text
 * parts are merged. Without any type parts, this produces a plain string literal type.
 */
export function _createTemplateLiteral(
    parts: readonly _TemplatePart[]
): TemplateLiteralTypeNode | LiteralTypeNode {
    const texts = [""]
    const types: TypeNode[] = []
    for (const part of parts) {
        if (typeof part === "string") {
            texts[texts.length - 1] += part
        } else {
            types.push(part)
            texts.push("")
        }
    }
    if (types.length === 0) {
        return _createLiteralNode(texts[0])
    }
    const [head, ...rest] = texts
    const spans = types.map((type, i): TemplateLiteralTypeSpan => {
        const text = rest[i]
        const raw = escapeTemplateText(text)
        const literal =
            i === types.length - 1
                ? tf.createTemplateTail(text, raw, TokenFlags.None)
                : tf.createTemplateMiddle(text, raw, TokenFlags.None)
        return tf.createTemplateLiteralTypeSpan(type, literal)
    })
    return tf.createTemplateLiteralTypeNode(
        tf.createTemplateHead(head, escapeTemplateText(head), TokenFlags.None),
        spans
    )
}
