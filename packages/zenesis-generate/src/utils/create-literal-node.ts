import {
    KeywordTypeNode,
    LiteralTypeNode,
    SyntaxKind,
    TokenFlags
} from "@typescript/native/ast"
import { z } from "zod"
import { tf } from "./tf.js"

export function _createLiteralNode(value: undefined): KeywordTypeNode
export function _createLiteralNode(
    value: Exclude<z.core.util.Literal, undefined>
): LiteralTypeNode
export function _createLiteralNode(
    value: z.core.util.Literal
): KeywordTypeNode | LiteralTypeNode
export function _createLiteralNode(
    value: unknown
): KeywordTypeNode | LiteralTypeNode {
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
            throw new Error("Unsupported literal value")
        default:
            throw new Error(`Unsupported literal value: ${String(value)}`)
    }
}

export function _createStringLiteralNode(value: string): LiteralTypeNode {
    return tf.createLiteralTypeNode(
        tf.createStringLiteral(value, TokenFlags.None)
    )
}

export function _createNumberLiteralNode(value: number): LiteralTypeNode {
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
        tf.createKeywordExpression(
            value ? SyntaxKind.TrueKeyword : SyntaxKind.FalseKeyword
        )
    )
}

export function _createNullLiteralNode(): LiteralTypeNode {
    return tf.createLiteralTypeNode(
        tf.createKeywordExpression(SyntaxKind.NullKeyword)
    )
}

export function _createUndefinedLiteralNode(): KeywordTypeNode {
    return tf.createKeywordTypeNode(SyntaxKind.UndefinedKeyword)
}
