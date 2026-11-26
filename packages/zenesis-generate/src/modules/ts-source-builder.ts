import {
    ImportDeclaration,
    ImportSpecifier,
    SourceFile,
    SyntaxKind,
    TokenFlags
} from "@typescript/native/ast"
import {
    CaseSensitivity,
    pathKey,
    toRootedFilePath
} from "@typescript/native/path"
import {
    type $DeclsShape,
    ZsExternalModule,
    ZsFile,
    symActual,
    zenesisError
} from "@zenesis/schema"
import { dirname, relative, resolve, sep } from "path"
import { tf } from "../utils/tf.js"
import { type FileBlueprint, TsModuleContext } from "./module.js"

export interface TsSourceBuilderOptions {
    root: string
}

function generateImportDeclaration(from: string, names: Set<string>) {
    let specifiers: ImportSpecifier[] = []
    for (const name of names) {
        specifiers.push(
            tf.createImportSpecifier(
                false,
                undefined,
                tf.createIdentifier(name)
            )
        )
    }
    const named = tf.createNamedImports(specifiers)
    const clause = tf.createImportClause(undefined, undefined, named)
    const declaration = tf.createImportDeclaration(
        undefined,
        clause,
        tf.createStringLiteral(from, TokenFlags.None)
    )
    return declaration
}

function generateImportDeclarations(imports: Map<string, Set<string>>) {
    let declarations: ImportDeclaration[] = []
    for (const [from, names] of imports) {
        declarations.push(generateImportDeclaration(from, names))
    }
    return declarations
}
export class TsSourceBuilder {
    constructor(readonly options: TsSourceBuilderOptions) {}

    private _unwrapFile(file: ZsFile | $DeclsShape<any>): ZsFile {
        return file instanceof ZsFile ? file : (file as any)[symActual]
    }

    _buildBlueprint(fileInput: ZsFile | $DeclsShape<any>): FileBlueprint {
        const file = this._unwrapFile(fileInput)
        const filePath = resolve(this.options.root, file.name)
        const context = new TsModuleContext(node => {
            const origin = node.origin
            if (origin instanceof ZsExternalModule) {
                return origin.name
            }
            if (origin instanceof ZsFile) {
                const path = relative(
                    dirname(filePath),
                    resolve(this.options.root, origin.name.replace(/\.ts$/, ".js"))
                )
                    .split(sep)
                    .join("/")
                return path.startsWith("../") ? path : `./${path}`
            }
            throw zenesisError({
                code: "import/invalid-origin",
                message: `Import "${node.name}" has no file or external module origin`
            })
        })
        return context.generateModule(file.body)
    }

    _buildSourceFile(fileInput: ZsFile | $DeclsShape<any>): SourceFile {
        const file = this._unwrapFile(fileInput)
        const blueprint = this._buildBlueprint(file)
        const imports = generateImportDeclarations(blueprint.imports)
        const declarations = [...blueprint.declarations.values()]
        const declStatements = [...imports, ...declarations]
        const eof = tf.createToken(SyntaxKind.EndOfFile)
        const filePath = toRootedFilePath(
            resolve(this.options.root, file.name),
            undefined
        )
        return tf.createSourceFile(
            declStatements,
            eof,
            "",
            filePath,
            pathKey(
                filePath,
                process.platform === "win32"
                    ? CaseSensitivity.Insensitive
                    : CaseSensitivity.Sensitive
            )
        )
    }
}
