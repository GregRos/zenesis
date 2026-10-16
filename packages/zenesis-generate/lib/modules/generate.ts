import { Map, Set, Stack } from "immutable"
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
function generateImportDeclaration(from: string, names: Set<string>) {
    let specifiers = Stack<ImportSpecifier>()
    for (const name of names) {
        specifiers = specifiers.push(
            tf.createImportSpecifier(
                false,
                undefined,
                tf.createIdentifier(name)
            )
        )
    }
    const named = tf.createNamedImports(specifiers.toArray())
    const clause = tf.createImportClause(undefined, undefined, named)
    const declaration = tf.createImportDeclaration(
        undefined,
        clause,
        tf.createStringLiteral(from, TokenFlags.None)
    )
    return declaration
}

function generateImportDeclarations(imports: Map<string, Set<string>>) {
    let declarations = Stack<ImportDeclaration>()
    for (const [from, names] of imports) {
        declarations = declarations.push(generateImportDeclaration(from, names))
    }
    return declarations.toArray()
}
export function fromBlueprint(blueprint: FileBlueprint): SourceFile {
    const imports = generateImportDeclarations(blueprint.imports)
    const declarations = blueprint.declarations.valueSeq().toArray()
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
