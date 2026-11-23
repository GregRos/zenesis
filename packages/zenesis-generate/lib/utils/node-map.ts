import {
    SchemaMap,
    ZsTypeArg,
    type ZsTypeVar,
    isZsDeclarableTypeLike,
    ZsReferableTypeLike,
    isZsWorldImport,
    isZsExternalImport,
    isZsReferableTypeLike
} from "@zenesis/schema"
import { Doddle, doddle } from "doddle"
import { Declaration, TypeReferenceNode } from "@typescript/native/ast"

export interface TypeDeclRef {
    declaration: Declaration
    reference: TypeReferenceNode
}
export class NodeMap {
    private readonly _typeArgs = new Map<ZsTypeVar, TypeReferenceNode | Doddle<TypeReferenceNode>>()
    private readonly _imports = new Map<
        object,
        Map<string, TypeReferenceNode | Doddle<TypeReferenceNode>>
    >()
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
            if (node instanceof ZsTypeArg) this._typeArgs.set(node.def.var, ref)
            else if (isZsWorldImport(node) || isZsExternalImport(node)) this._setImport(node, ref)
            else this._map.set(node, { node, ref })
        }
    }
    static create(missingNode: (node: ZsReferableTypeLike) => TypeReferenceNode) {
        return new NodeMap([], missingNode)
    }

    get(node: ZsReferableTypeLike): TypeReferenceNode {
        // Type variables are not owned declarations and do not have declaration IDs.
        if (node instanceof ZsTypeArg) {
            const ref = this._typeArgs.get(node.def.var)
            if (ref) return doddle.is(ref) ? ref.pull() : ref
            const resolved = this._missingNode(node)
            this._typeArgs.set(node.def.var, resolved)
            return resolved
        }
        // Imports carry origin information that a declaration ID alone cannot distinguish.
        if (isZsWorldImport(node) || isZsExternalImport(node)) {
            const origin = node.origin ?? node
            const cached = this._imports.get(origin)?.get(node.def.name)
            if (cached) return doddle.is(cached) ? cached.pull() : cached
            const resolved = this._missingNode(node)
            this._setImport(node, resolved)
            return resolved
        }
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

    set(node: ZsReferableTypeLike, ref: TypeReferenceNode | Doddle<TypeReferenceNode>) {
        const scoped = new NodeMap([], this._missingNode)
        for (const [key, entry] of this._map) scoped._map.set(key, entry)
        for (const [variable, typeRef] of this._typeArgs) scoped._typeArgs.set(variable, typeRef)
        for (const [origin, refs] of this._imports) {
            scoped._imports.set(origin, new Map(refs))
        }
        if (node instanceof ZsTypeArg) scoped._typeArgs.set(node.def.var, ref)
        else if (isZsWorldImport(node) || isZsExternalImport(node)) scoped._setImport(node, ref)
        else scoped._map.set(node, { node, ref })
        return scoped
    }

    private _setImport(
        node: ZsReferableTypeLike & { origin?: object; def: { name: string } },
        ref: TypeReferenceNode | Doddle<TypeReferenceNode>
    ) {
        const origin = node.origin ?? node
        let refs = this._imports.get(origin)
        if (!refs) this._imports.set(origin, (refs = new Map()))
        refs.set(node.def.name, ref)
    }
}
