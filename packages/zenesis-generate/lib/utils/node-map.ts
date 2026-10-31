import {
    ZsReferableTypeLike,
    describeZenesisNode,
    isDeclarableType,
    isImport
} from "@zenesis/schema"
import { Doddle, doddle } from "doddle"
import { Declaration, TypeReferenceNode } from "typescript/ast"

export interface TypeDeclRef {
    declaration: Declaration
    reference: TypeReferenceNode
}
export class NodeMap {
    private readonly _map: Map<
        ZsReferableTypeLike,
        TypeReferenceNode | Doddle<TypeReferenceNode>
    >
    constructor(
        _map: Iterable<
            [ZsReferableTypeLike, TypeReferenceNode | Doddle<TypeReferenceNode>]
        >,
        private readonly _missingNode: (
            node: ZsReferableTypeLike
        ) => TypeReferenceNode
    ) {
        this._map = new Map(_map)
    }
    static create(
        missingNode: (node: ZsReferableTypeLike) => TypeReferenceNode
    ) {
        return new NodeMap([], missingNode)
    }

    get(node: ZsReferableTypeLike): TypeReferenceNode {
        const ref = this._map.get(node)
        if (ref) {
            if (doddle.is(ref)) {
                return ref.pull()
            }
            return ref
        }
        if (!isImport(node) && !isDeclarableType(node)) {
            throw new Error(
                `Node ${describeZenesisNode(node)} is not declarable`
            )
        }
        const newNode = this._missingNode(node)
        this._map.set(node, newNode)
        return newNode
    }

    set(
        node: ZsReferableTypeLike,
        ref: TypeReferenceNode | Doddle<TypeReferenceNode>
    ) {
        return new NodeMap(this._map.set(node, ref), this._missingNode)
    }
}
