import {
    ImportDeclaration,
    ImportSpecifier,
    SourceFile,
    SyntaxKind,
    TokenFlags
} from "typescript/ast"
import { tf } from "../utils/tf"
import { FileBlueprint } from "./module"
import { resolve } from "path"
import { seq } from "doddle"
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
export function fromBlueprint(blueprint: FileBlueprint): SourceFile {
    const imports = generateImportDeclarations(blueprint.imports)
    const declarations = seq(blueprint.declarations.values()).toArray().pull()
    const declStatements = [...imports, ...declarations]
    const eof = tf.createToken(SyntaxKind.EndOfFile)
    const sf = tf.createSourceFile(
        declStatements,
        eof,
        "",
        "" as any,
        "" as any
    )
    return sf
}
