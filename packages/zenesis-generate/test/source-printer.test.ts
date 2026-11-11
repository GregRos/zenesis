import { TsSourcePrinter } from "@lib"
import { tf } from "@lib/utils/tf"
import { SyntaxKind, type KeywordTypeSyntaxKind } from "@typescript/native/ast"
import { CaseSensitivity, pathKey, toRootedFilePath } from "@typescript/native/path"
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "fs"
import { tmpdir } from "os"
import { dirname, join, resolve } from "path"

let directory: string

beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), "zenesis-source-printer-"))
})

afterEach(() => {
    rmSync(directory, { recursive: true, force: true })
})

function sourceFile(fileName: string, type: KeywordTypeSyntaxKind) {
    const filePath = toRootedFilePath(resolve(fileName), undefined)
    return tf.createSourceFile(
        [
            tf.createTypeAliasDeclaration(
                [
                    tf.createToken(SyntaxKind.ExportKeyword),
                    tf.createToken(SyntaxKind.DeclareKeyword)
                ],
                tf.createIdentifier("Name"),
                undefined,
                tf.createKeywordTypeNode(type)
            )
        ],
        tf.createToken(SyntaxKind.EndOfFile),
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

it("prints an independent source AST to its embedded path and creates directories", () => {
    const filePath = join(directory, "nested", "models.ts")
    const source = sourceFile(filePath, SyntaxKind.StringKeyword)

    new TsSourcePrinter()._printFile(source)

    expect(readdirSync(dirname(filePath))).toEqual(["models.ts"])
    expect(readFileSync(filePath, "utf8").trim()).toBe(
        "export declare type Name = string;"
    )
})

it("replaces existing output when printing an updated source file", () => {
    const filePath = join(directory, "models.ts")
    const printer = new TsSourcePrinter()

    printer._printFile(sourceFile(filePath, SyntaxKind.StringKeyword))
    printer._printFile(sourceFile(filePath, SyntaxKind.NumberKeyword))

    expect(readFileSync(filePath, "utf8").trim()).toBe(
        "export declare type Name = number;"
    )
})

it("propagates filesystem errors without overwriting the blocking file", () => {
    const blockingPath = join(directory, "blocked")
    writeFileSync(blockingPath, "not a directory")
    const source = sourceFile(
        join(blockingPath, "models.ts"),
        SyntaxKind.StringKeyword
    )

    expect(() => new TsSourcePrinter()._printFile(source)).toThrow()
    expect(readFileSync(blockingPath, "utf8")).toBe("not a directory")
})
