import {
    KeywordTypeNode,
    LiteralTypeNode,
    SyntaxKind,
    TokenFlags,
    TypeNode
} from "@typescript/native/ast"
import { zenesisError } from "@zenesis/schema"
import { z } from "zod"
import { tf } from "./tf.js"

function unsupportedLiteral(description: string, reason: string): never {
    return zenesisError({
        code: "expression/unsupported-literal",
        message: `Unsupported literal value: ${description}. ${reason}`
    })
}

const literalKinds =
    "Literal types can only be strings, numbers, bigints, booleans, null or undefined."

export function _createLiteralNode(value: undefined): KeywordTypeNode
export function _createLiteralNode(value: Exclude<z.core.util.Literal, undefined>): LiteralTypeNode
export function _createLiteralNode(value: z.core.util.Literal): KeywordTypeNode | LiteralTypeNode
export function _createLiteralNode(value: unknown): KeywordTypeNode | LiteralTypeNode {
    switch (typeof value) {
        case "string":
            return _createStringLiteralNode(value)
        case "number":
            return _createNumberLiteralNode(value)
        case "bigint":
            return _createBigIntLiteralNode(value)
        case "boolean":
            return _createBooleanLiteralNode(value)
        case "undefined":
            return _createUndefinedLiteralNode()
        case "object":
            if (value === null) {
                return _createNullLiteralNode()
            }
            return unsupportedLiteral(Array.isArray(value) ? "an array" : "an object", literalKinds)
        default:
            return unsupportedLiteral(String(value), literalKinds)
    }
}

/**
 * The union of a literal schema's values. A single value is emitted on its own, and no values at
 * all is `never`, since such a schema accepts nothing.
 */
export function _createLiteralUnionNode(values: readonly z.core.util.Literal[]): TypeNode {
    const members = values.map(value => _createLiteralNode(value))
    switch (members.length) {
        case 0:
            return tf.createKeywordTypeNode(SyntaxKind.NeverKeyword)
        case 1:
            return members[0]
        default:
            return tf.createUnionTypeNode(members)
    }
}

export function _createStringLiteralNode(value: string): LiteralTypeNode {
    return tf.createLiteralTypeNode(tf.createStringLiteral(value, TokenFlags.None))
}

export function _createNumberLiteralNode(value: number): LiteralTypeNode {
    if (!Number.isFinite(value)) {
        unsupportedLiteral(
            String(value),
            "TypeScript has no literal types for NaN or Infinity; use z.number() instead."
        )
    }
    const literal =
        value < 0
            ? tf.createPrefixUnaryExpression(
                  SyntaxKind.MinusToken,
                  tf.createNumericLiteral(`${-value}`, TokenFlags.None)
              )
            : tf.createNumericLiteral(`${value}`, TokenFlags.None)
    return tf.createLiteralTypeNode(literal)
}

export function _createBigIntLiteralNode(value: bigint): LiteralTypeNode {
    const literal =
        value < 0n
            ? tf.createPrefixUnaryExpression(
                  SyntaxKind.MinusToken,
                  tf.createBigIntLiteral(`${-value}n`, TokenFlags.None)
              )
            : tf.createBigIntLiteral(`${value}n`, TokenFlags.None)
    return tf.createLiteralTypeNode(literal)
}

export function _createBooleanLiteralNode(value: boolean): LiteralTypeNode {
    return tf.createLiteralTypeNode(
        tf.createKeywordExpression(value ? SyntaxKind.TrueKeyword : SyntaxKind.FalseKeyword)
    )
}

export function _createNullLiteralNode(): LiteralTypeNode {
    return tf.createLiteralTypeNode(tf.createKeywordExpression(SyntaxKind.NullKeyword))
}

export function _createUndefinedLiteralNode(): KeywordTypeNode {
    return tf.createKeywordTypeNode(SyntaxKind.UndefinedKeyword)
}
