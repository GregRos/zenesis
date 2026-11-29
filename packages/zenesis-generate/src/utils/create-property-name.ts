import { Identifier, StringLiteral, TokenFlags } from "@typescript/native/ast"
import { tf } from "./tf.js"

const identifierPattern = /^[\p{ID_Start}$_][\p{ID_Continue}$‌‍]*$/u

/** Whether `name` can be written as a bare identifier in a property name position. */
export function _isIdentifierName(name: string): boolean {
    return identifierPattern.test(name)
}

/**
 * Creates the name node for an object type property, interface member, or class member. Names that
 * aren't valid identifiers (e.g. `"foo-bar"`, `"1x"`, `""`) are emitted as quoted string literals.
 * Reserved words are valid property names, so they stay unquoted.
 */
export function _createPropertyName(name: string): Identifier | StringLiteral {
    return _isIdentifierName(name)
        ? tf.createIdentifier(name)
        : tf.createStringLiteral(name, TokenFlags.None)
}
