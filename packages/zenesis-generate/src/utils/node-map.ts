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

/**
 * One schema node currently being converted. Frames form an immutable linked list from
 * the innermost node outwards, so each context sees only its own ancestors.
 */
interface ResolutionFrame {
    readonly node: object
    readonly label: string
    readonly parent: ResolutionFrame | undefined
}

export class NodeMap {
    private _resolving: ResolutionFrame | undefined = undefined
    private _map: SchemaMap<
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
        scoped._resolving = this._resolving
        return scoped
    }

    /** Labels of the nodes being resolved, outermost first. */
    get resolutionPath(): string[] {
        const labels: string[] = []
        for (let frame = this._resolving; frame; frame = frame.parent) labels.unshift(frame.label)
        return labels
    }

    /**
     * Returns a map that records `node` as being resolved. The stack travels with the map,
     * so it follows recursion across expression, member and declaration contexts.
     *
     * Throws if `node` is already being resolved: that cycle never passes through a
     * declaration, so nothing would ever turn it into a type reference.
     */
    enter(node: object, label: string): NodeMap {
        for (let frame = this._resolving; frame; frame = frame.parent) {
            if (frame.node === node) {
                const path = [...this.resolutionPath, label].join(" -> ")
                throw new Error(
                    `Circular schema reference with no declaration to break it: ${path}. ` +
                        "Wrap the recursive part in a declaration such as a type alias."
                )
            }
        }
        const entered = new NodeMap([], this._missingNode)
        entered._map = this._map
        entered._resolving = { node, label, parent: this._resolving }
        return entered
    }
}
