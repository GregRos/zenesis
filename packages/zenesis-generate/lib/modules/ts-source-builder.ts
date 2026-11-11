import {
    ImportDeclaration,
    ImportSpecifier,
    SourceFile,
    SyntaxKind,
    TokenFlags
} from "@typescript/native/ast"
import { CaseSensitivity, pathKey, toRootedFilePath } from "@typescript/native/path"
import {
    ZsExternalModule,
    type ZsFileContents,
    ZsZenesisModule,
    describeZenesisNode,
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

    _buildBlueprint(file: ZsFileContents): FileBlueprint {
        const filePath = resolve(this.options.root, `${file.name}.ts`)
        const context = new TsModuleContext(node => {
            const origin = node.origin
            if (origin instanceof ZsExternalModule) {
                return origin.name
            }
            if (origin instanceof ZsZenesisModule) {
                const path = relative(
                    dirname(filePath),
                    resolve(this.options.root, `${origin.name}.js`)
                )
                    .split(sep)
                    .join("/")
                return path.startsWith(".") ? path : `./${path}`
            }
            throw zenesisError({
                code: "import/invalid-origin",
                message: `Import ${node.name} has an invalid origin type: ${describeZenesisNode(node)}`
            })
        })
        return context.generateModule(file.body)
    }

    _buildSourceFile(file: ZsFileContents): SourceFile {
        const blueprint = this._buildBlueprint(file)
        const imports = generateImportDeclarations(blueprint.imports)
        const declarations = [...blueprint.declarations.values()]
        const declStatements = [...imports, ...declarations]
        const eof = tf.createToken(SyntaxKind.EndOfFile)
        const filePath = toRootedFilePath(
            resolve(this.options.root, `${file.name}.ts`),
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
