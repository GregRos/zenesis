import {
    type ZsDeclarationBody,
    type ZsAnyImport,
    type ZsDeclarableTypeLike,
    type ZsReferableTypeLike,
    isZsDeclarableTypeLike,
    ZsDeclKind,
    zenesisError,
    isAnyImport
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
    constructor(private readonly _importResolver: (node: ZsAnyImport) => string) {}

    private _resolveReference(
        body: ZsDeclarationBody,
        importedFrom: Map<string, string>,
        node: ZsReferableTypeLike
    ) {
        if (!isAnyImport(node)) {
            return zenesisError({
                code: "scope/out-of-scope",
                message: `Reference "${node.def.id}" is outside this file's scope`
            })
        }
        const { name } = node
        const path = this._importResolver(node)
        const previous = importedFrom.get(name)
        if (
            !body.isNameCurrentlyAvailable(name) ||
            (previous !== undefined && previous !== path)
        ) {
            return zenesisError({
                code: "module/name-collision",
                message: `Import "${name}" from "${path}" conflicts with another name in this file`
            })
        }
        importedFrom.set(name, path)
        return _createAmbientTypeNode(name)
    }

    generateModule(body: ZsDeclarationBody): FileBlueprint {
        const importedFrom = new Map<string, string>()
        const locals: ZsDeclarableTypeLike[] = []
        for (const node of body) {
            if (isZsDeclarableTypeLike(node)) {
                locals.push(node)
            } else if (node.def.zsType === ZsDeclKind.Value) {
                throw new Error("Values are not supported")
            } else {
                throw new Error("Unknown node type")
            }
        }
        const refs = new NodeMap(
            locals.map(node => [node, _createAmbientTypeNode(node.def.name)]),
            this._resolveReference.bind(this, body, importedFrom)
        )
        const declarations = new Map<string, MixedDeclarations>()
        const context = new TypeDeclContext(refs)
        for (const schema of locals) {
            const { name, exported } = schema.def
            const modifiers = exported ? [tf.createToken(SyntaxKind.ExportKeyword)] : []

            declarations.set(name, context.convert(modifiers, schema))
        }

        const imports = new Map<string, Set<string>>()
        for (const [name, path] of importedFrom) {
            const names = imports.get(path)
            if (names) names.add(name)
            else imports.set(path, new Set([name]))
        }
        return { imports, declarations }
    }
}
