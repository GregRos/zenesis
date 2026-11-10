import {
    ZsExternalImport,
    type ZsExportable,
    ZsImport,
    ZsImportedReference,
    ZsMappedKeyRef,
    ZsModuleDeclarableTypeLike,
    ZsReferableTypeLike,
    ZsTypeArg,
    describeZenesisNode,
    isImport,
    isModuleDeclarableTypeLike,
    isSelfref,
    isValue,
    zenesisError
} from "@zenesis/schema"

import { Doddle, doddle } from "doddle"
import {
    ClassDeclaration,
    EnumDeclaration,
    FunctionDeclaration,
    InterfaceDeclaration,
    SyntaxKind,
    TypeAliasDeclaration,
    TypeReferenceNode,
    VariableStatement,
    type ExportDeclaration
} from "typescript/ast"
import { TypeDeclContext } from "../declarations/type-decl-context"
import { NodeMap } from "../utils/node-map"
import { tf } from "../utils/tf"

export class ScopeEscapeError extends Error {
    constructor(node: ZsMappedKeyRef | ZsTypeArg) {
        super(`${node.constructor.name}(${node.name}) has escaped its scope!`)
    }
}

export class NameCollisionError extends Error {
    constructor(name: string) {
        super(`Name collision: ${name}`)
    }
}

export type MixedDeclarations =
    | ClassDeclaration
    | TypeAliasDeclaration
    | InterfaceDeclaration
    | FunctionDeclaration
    | EnumDeclaration
    | VariableStatement
    | ExportDeclaration

export interface FileBlueprint {
    imports: Map<string, Set<string>>
    declarations: Map<string, MixedDeclarations>
}

export class ImportContext {
    constructor(
        private readonly _importResolver: (
            node: ZsImport | ZsExternalImport
        ) => string
    ) {}

    generateModule(body: Iterable<ZsExportable>): FileBlueprint {
        let schemaToReference = new Map<
            ZsReferableTypeLike,
            TypeReferenceNode | Doddle<TypeReferenceNode>
        >()
        let namespace = new Set<string>()
        let delayedDeclarations = new Map<string, Doddle<MixedDeclarations>>()
        let imports = new Map<string, Set<string>>()

        const registerReferable = (node: ZsReferableTypeLike) => {
            if (schemaToReference.has(node)) {
                throw zenesisError({
                    code: "module/duplicate-node",
                    message: `Module body has already declared this node: ${describeZenesisNode(node)}`
                })
            }
            if (isSelfref(node)) {
                throw zenesisError({
                    code: "selfref/out-of-scope",
                    message: `Selfref node ${describeZenesisNode(node)} has escaped its scope!`
                })
            }
            if (namespace.has(node.name)) {
                throw zenesisError({
                    code: "module/name-collision",
                    message: `Module body already has a declaration with the name: ${node.name}`
                })
            }
            const typeReferenceNode = tf.createTypeReferenceNode(
                tf.createIdentifier(node.name)
            )
            const newSchemaToReference = schemaToReference.set(
                node,
                typeReferenceNode
            )
            const newNamespace = namespace.add(node.name)
            if (isImport(node)) {
                addImport(node)
            } else if (isModuleDeclarableTypeLike(node)) {
                addDeclaration(node, false)
            }
            schemaToReference = newSchemaToReference
            namespace = newNamespace
            return typeReferenceNode
        }

        const addImport = (schema: ZsImportedReference) => {
            const relativePath = this._importResolver(schema)
            let existing = imports.get(relativePath)
            if (!existing) {
                existing = new Set()
            }
            if (existing.has(schema.name)) {
                throw new NameCollisionError(schema.name)
            }
            existing.add(schema.name)
            imports.set(relativePath, existing)
        }

        const addDeclaration = (
            schema: ZsModuleDeclarableTypeLike,
            exported: boolean = false
        ) => {
            if (schemaToReference.has(schema)) {
                throw new NameCollisionError(schema.name)
            }
            schemaToReference.set(
                schema,
                tf.createTypeReferenceNode(tf.createIdentifier(schema.name))
            )
            const declaration = doddle(() => {
                const ctx = new TypeDeclContext(
                    new NodeMap(schemaToReference, x => registerReferable(x))
                )

                const modifiers = exported
                    ? [tf.createToken(SyntaxKind.ExportKeyword)]
                    : []
                return ctx.convert(modifiers, schema)
            })
            delayedDeclarations.set(schema.name, declaration)
        }

        for (const node of body) {
            if (isModuleDeclarableTypeLike(node)) {
                addDeclaration(node, node.def.exported === true)
            } else if (isValue(node)) {
                throw new Error("Values are not supported")
            } else {
                throw new Error("Unknown node type")
            }
        }
        let finalDeclaraitons = new Map<string, MixedDeclarations>()
        while (delayedDeclarations.size > 0) {
            for (const [name, delayedDeclaration] of delayedDeclarations) {
                const declaration = delayedDeclaration.pull()
                finalDeclaraitons.set(name, declaration)
                delayedDeclarations.delete(name)
            }
        }

        return {
            imports,
            declarations: finalDeclaraitons
        }
    }
}
