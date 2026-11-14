import {
    ImportContext,
    ImportResolver,
    type ZsExportable,
    isModuleDeclarableTypeLike,
    isValue
} from "@zenesis/schema"

import {
    ClassDeclaration,
    EnumDeclaration,
    FunctionDeclaration,
    InterfaceDeclaration,
    SyntaxKind,
    TypeAliasDeclaration,
    VariableStatement,
    type ExportDeclaration
} from "@typescript/native/ast"
import { TypeDeclContext } from "../declarations/type-decl-context.js"
import { NodeMap } from "../utils/node-map.js"
import { tf } from "../utils/tf.js"
import { _createAmbientTypeNode } from "../utils/create-ambient-type.js"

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

export class TsModuleContext {
    constructor(private readonly _importResolver: ImportResolver) {}

    generateModule(body: Iterable<ZsExportable>): FileBlueprint {
        const imports = new ImportContext(this._importResolver)
        for (const node of body) {
            if (isModuleDeclarableTypeLike(node)) {
                imports.addDeclaration(node, node.def.exported === true)
            } else if (isValue(node)) {
                throw new Error("Values are not supported")
            } else {
                throw new Error("Unknown node type")
            }
        }
        const refs = NodeMap.create(node =>
            tf.createTypeReferenceNode(
                tf.createIdentifier(imports.registerReferable(node))
            )
        )
        const declarations = new Map<string, MixedDeclarations>()
        for (const [name, { schema, exported }] of imports.declarations) {
            refs.set(schema, _createAmbientTypeNode(name))
        }

        for (const [name, { schema, exported }] of imports.declarations) {
            const modifiers = exported
                ? [tf.createToken(SyntaxKind.ExportKeyword)]
                : []

            declarations.set(
                name,
                new TypeDeclContext(refs).convert(modifiers, schema)
            )
        }

        return {
            imports: imports.imports,
            declarations
        }
    }
}
