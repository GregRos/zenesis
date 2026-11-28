import { SyntaxKind, TypeNode, TypeReferenceNode } from "@typescript/native/ast"
import { tf } from "./tf.js"

export function _createAmbientTypeNode(
    name: string,
    typeArgExprs?: readonly TypeNode[]
): TypeReferenceNode {
    return tf.createTypeReferenceNode(tf.createIdentifier(name), typeArgExprs)
}

export function _createMapNode(keyType: TypeNode, valueType: TypeNode): TypeReferenceNode {
    return _createAmbientTypeNode("Map", [keyType, valueType])
}

export function _createSetNode(valueType: TypeNode): TypeReferenceNode {
    return _createAmbientTypeNode("Set", [valueType])
}

export function _createPromiseNode(type: TypeNode): TypeReferenceNode {
    return _createAmbientTypeNode("Promise", [type])
}

export function _createReadonlyNode(type: TypeNode): TypeReferenceNode {
    return _createAmbientTypeNode("Readonly", [type])
}

/**
 * `Exclude<T, undefined>`, matching Zod's `NoUndefined<T>` output for `.nonoptional()`. Always
 * emitted as-is: `undefined` can come from unions, aliases or generic instantiations, so removing
 * it structurally is unsound and is left to the compiler.
 */
export function _createNonOptionalNode(type: TypeNode): TypeReferenceNode {
    return _createAmbientTypeNode("Exclude", [
        type,
        tf.createKeywordTypeNode(SyntaxKind.UndefinedKeyword)
    ])
}

export function _createRecord(
    keyType: TypeNode,
    valueType: TypeNode,
    partial?: boolean
): TypeReferenceNode {
    const record = _createAmbientTypeNode("Record", [keyType, valueType])
    return partial ? _createAmbientTypeNode("Partial", [record]) : record
}
