import {
    SchemaMap,
    isZsDeclarableTypeLike,
    ZsReferableTypeLike,
    isZsWorldImport,
    isZsAmbient,
    isZsReferableTypeLike
} from "@zenesis/schema"
import { Doddle, doddle } from "doddle"
import { Declaration, TypeReferenceNode } from "@typescript/native/ast"
import { _createAmbientTypeNode } from "./create-ambient-type.js"

export interface TypeDeclRef {
    declaration: Declaration
    reference: TypeReferenceNode
}
export class NodeMap {
    private readonly _map: SchemaMap<
        ZsReferableTypeLike,
        { node: ZsReferableTypeLike; ref: TypeReferenceNode | Doddle<TypeReferenceNode> }
    >
    constructor(
        _map: Iterable<
            readonly [ZsReferableTypeLike, TypeReferenceNode | Doddle<TypeReferenceNode>]
        >,
        private readonly _missingNode: (node: ZsReferableTypeLike) => TypeReferenceNode
    ) {
        this._map = new SchemaMap()
        for (const [node, ref] of _map) {
            this._map.set(node, { node, ref })
        }
    }
    static create(missingNode: (node: ZsReferableTypeLike) => TypeReferenceNode) {
        return new NodeMap([], missingNode)
    }

    get(node: ZsReferableTypeLike): TypeReferenceNode {
        // Imports carry origin information that a declaration ID alone cannot distinguish.
        if (isZsWorldImport(node)) return this._missingNode(node)
        // Ambient types are global: referenced by name, never declared or imported.
        if (isZsAmbient(node)) return _createAmbientTypeNode(node.name)
        const entry = this._map.get(node)
        if (
            entry &&
            (!isZsDeclarableTypeLike(node) ||
                (isZsDeclarableTypeLike(entry.node) && entry.node.def.owner === node.def.owner))
        ) {
            const { ref } = entry
            if (doddle.is(ref)) {
                return ref.pull()
            }
            return ref
        }
        if (!isZsReferableTypeLike(node)) {
            throw new Error("Node is not declarable")
        }
        const newNode = this._missingNode(node)
        this._map.set(node, { node, ref: newNode })
        return newNode
    }

    set(node: ZsReferableTypeLike, ref: TypeReferenceNode) {
        const scoped = new NodeMap([], this._missingNode)
        for (const [key, entry] of this._map) scoped._map.set(key, entry)
        scoped._map.set(node, { node, ref })
        return scoped
    }
}
