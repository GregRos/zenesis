import {
    _createBigIntLiteralNode,
    _createBooleanLiteralNode,
    _createLiteralNode,
    _createNullLiteralNode,
    _createNumberLiteralNode,
    _createStringLiteralNode,
    _createUndefinedLiteralNode
} from "@lib/utils/create-literal-node"
import { SyntaxKind } from "@typescript/native/ast"

it.each([
    {
        value: 0,
        literal: { kind: SyntaxKind.NumericLiteral, text: "0" }
    },
    {
        value: 12.5,
        literal: { kind: SyntaxKind.NumericLiteral, text: "12.5" }
    },
    {
        value: -12.5,
        literal: {
            kind: SyntaxKind.PrefixUnaryExpression,
            operator: SyntaxKind.MinusToken,
            operand: { kind: SyntaxKind.NumericLiteral, text: "12.5" }
        }
    },
    {
        value: NaN,
        literal: { kind: SyntaxKind.NumericLiteral, text: "NaN" }
    }
])("creates number literal types for $value", ({ value, literal }) => {
    for (const node of [
        _createNumberLiteralNode(value),
        _createLiteralNode(value)
    ]) {
        expect(node).toMatchObject({ kind: SyntaxKind.LiteralType, literal })
    }
})

it.each([
    {
        value: 0n,
        literal: { kind: SyntaxKind.BigIntLiteral, text: "0n" }
    },
    {
        value: 123456789012345678901234567890n,
        literal: {
            kind: SyntaxKind.BigIntLiteral,
            text: "123456789012345678901234567890n"
        }
    },
    {
        value: -123456789012345678901234567890n,
        literal: {
            kind: SyntaxKind.PrefixUnaryExpression,
            operator: SyntaxKind.MinusToken,
            operand: {
                kind: SyntaxKind.BigIntLiteral,
                text: "123456789012345678901234567890n"
            }
        }
    }
])("preserves bigint literal precision for $value", ({ value, literal }) => {
    for (const node of [
        _createBigIntLiteralNode(value),
        _createLiteralNode(value)
    ]) {
        expect(node).toMatchObject({ kind: SyntaxKind.LiteralType, literal })
    }
})

it.each(["", 'line\n"quoted"\\text'])(
    "preserves string literal contents for %p",
    value => {
        for (const node of [
            _createStringLiteralNode(value),
            _createLiteralNode(value)
        ]) {
            expect(node).toMatchObject({
                kind: SyntaxKind.LiteralType,
                literal: { kind: SyntaxKind.StringLiteral, text: value }
            })
        }
    }
)

it.each([
    { value: true, kind: SyntaxKind.TrueKeyword },
    { value: false, kind: SyntaxKind.FalseKeyword }
])("creates the correct boolean literal for $value", ({ value, kind }) => {
    for (const node of [
        _createBooleanLiteralNode(value),
        _createLiteralNode(value)
    ]) {
        expect(node).toMatchObject({
            kind: SyntaxKind.LiteralType,
            literal: { kind }
        })
    }
})

it("distinguishes null literal types from undefined keyword types", () => {
    for (const node of [_createNullLiteralNode(), _createLiteralNode(null)]) {
        expect(node).toMatchObject({
            kind: SyntaxKind.LiteralType,
            literal: { kind: SyntaxKind.NullKeyword }
        })
    }
    for (const node of [
        _createUndefinedLiteralNode(),
        _createLiteralNode(undefined)
    ]) {
        expect(node.kind).toBe(SyntaxKind.UndefinedKeyword)
    }
})

it.each([
    { name: "object", value: {} },
    { name: "array", value: [] },
    { name: "symbol", value: Symbol("unsupported") },
    { name: "function", value: () => undefined }
])("rejects unsupported $name literal values", ({ value }) => {
    expect(() => {
        // @ts-expect-error Unsupported values must also be rejected at runtime.
        return _createLiteralNode(value)
    }).toThrow("Unsupported literal value")
})
