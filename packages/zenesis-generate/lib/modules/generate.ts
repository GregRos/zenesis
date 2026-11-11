import {
    ImportDeclaration,
    ImportSpecifier,
    SourceFile,
    SyntaxKind,
    TokenFlags
} from "@typescript/native/ast"
import { CaseSensitivity, pathKey, toRootedFilePath } from "@typescript/native/path"
import { tf } from "../utils/tf.js"
import { FileBlueprint } from "./module.js"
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
export function fromBlueprint(
    blueprint: FileBlueprint,
    fileName: string
): SourceFile {
    const imports = generateImportDeclarations(blueprint.imports)
    const declarations = [...blueprint.declarations.values()]
    const declStatements = [...imports, ...declarations]
    const eof = tf.createToken(SyntaxKind.EndOfFile)
    const filePath = toRootedFilePath(resolve(fileName), undefined)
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
import { resolve } from "path"
