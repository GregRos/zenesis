import { Identifier, NumericLiteral, StringLiteral, TokenFlags } from "@typescript/native/ast"
import { tf } from "./tf.js"

const identifierPattern = /^[\p{ID_Start}$_][\p{ID_Continue}$‌‍]*$/u

/** Whether `name` can be written as a bare identifier in a property name position. */
export function _isIdentifierName(name: string): boolean {
    return identifierPattern.test(name)
}

/**
 * Whether `name` can be written as a bare numeric literal that names the same property, i.e. it is
 * the canonical string form of a non-negative finite number (`"1"`, `"1.5"`, but not `"01"`).
 */
export function _isNumericName(name: string): boolean {
    const value = Number(name)
    return name !== "" && Number.isFinite(value) && value >= 0 && String(value) === name
}

/**
 * Creates the name node for an object type property, interface member, or class member. Names that
 * are neither valid identifiers nor canonical numbers (e.g. `"foo-bar"`, `"1x"`, `""`) are emitted
 * as quoted string literals. Reserved words are valid property names, so they stay unquoted.
 */
export function _createPropertyName(name: string): Identifier | NumericLiteral | StringLiteral {
    if (_isIdentifierName(name)) {
        return tf.createIdentifier(name)
    }
    if (_isNumericName(name)) {
        return tf.createNumericLiteral(name, TokenFlags.None)
    }
    return tf.createStringLiteral(name, TokenFlags.None)
}
