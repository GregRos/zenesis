import { zenesisError } from "../errors.js"
import {
    isGenericSelfref,
    isImport,
    isSelfref
} from "../utils/check/is-reference.js"
import {
    isForeignImport,
    isModuleDeclarableTypeLike
} from "../utils/check/is-type.js"
import { describeZenesisNode } from "../utils/describe.js"
import { SchemaMap } from "../utils/schema-map.js"
import {
    ZsImport,
    ZsModuleDeclarableTypeLike,
    ZsReferableTypeLike
} from "../utils/unions.js"

export type ImportResolver = (node: ZsImport) => string

export interface ZsModuleDeclaration {
    schema: ZsModuleDeclarableTypeLike
    exported: boolean
}

export class ImportContext {
    readonly imports = new Map<string, Set<string>>()
    readonly declarations = new Map<string, ZsModuleDeclaration>()
    private readonly _references = new SchemaMap<ZsReferableTypeLike, string>()
    private readonly _namespace = new Set<string>()

    constructor(private readonly _importResolver: ImportResolver) {}

    private _register(node: ZsReferableTypeLike, exported = false): string {
        if (this._references.has(node)) {
            throw zenesisError({
                code: "module/duplicate-node",
                message: `Module body has already declared this node: ${describeZenesisNode(node)}`
            })
        }
        if (isSelfref(node) || isGenericSelfref(node)) {
            throw zenesisError({
                code: "selfref/out-of-scope",
                message: `Selfref node ${describeZenesisNode(node)} has escaped its scope!`
            })
        }
        if (this._namespace.has(node.name)) {
            throw zenesisError({
                code: "module/name-collision",
                message: `Module body already has a declaration with the name: ${node.name}`
            })
        }
        if (isImport(node) || isForeignImport(node)) {
            const path = this._importResolver(node)
            let names = this.imports.get(path)
            if (!names) {
                names = new Set()
                this.imports.set(path, names)
            }
            names.add(node.name)
        } else if (isModuleDeclarableTypeLike(node)) {
            this.declarations.set(node.name, { schema: node, exported })
        } else {
            throw zenesisError({
                code: "scope/out-of-scope",
                message: `Node ${describeZenesisNode(node)} has escaped its scope!`
            })
        }
        this._references.set(node, node.name)
        this._namespace.add(node.name)
        return node.name
    }

    addDeclaration(schema: ZsModuleDeclarableTypeLike, exported = false) {
        this._register(schema, exported)
    }

    registerReferable(node: ZsReferableTypeLike): string {
        return this._references.get(node) ?? this._register(node)
    }
}
