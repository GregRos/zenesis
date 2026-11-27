import { afterAll, expect } from "@jest/globals"
import {
    isInterfaceDeclaration,
    isTypeAliasDeclaration,
    SyntaxKind,
    type Node,
    type SourceFile
} from "@typescript/native/ast"
import { API } from "@typescript/native/sync"

/**
 * What a TypeScript snippet passed to {@link normalizeTs} or `toBeTs` represents:
 *
 * - `type`: a type expression, e.g. `Map<string, number>[]`
 * - `member`: a single interface/class member, e.g. `readonly value?: string`
 * - `statement`: one or more top-level statements, e.g. `export type X = string`
 */
export type TsSnippetKind = "type" | "member" | "statement"

let api: API | undefined

function getApi(): API {
    return (api ??= new API({}))
}

afterAll(() => {
    api?.close()
    api = undefined
})

/** Prints a (possibly synthesized) AST node or source file as TypeScript text. */
export function printTs(node: Node): string {
    const printer = getApi().printer
    return node.kind === SyntaxKind.SourceFile
        ? printer.printFile(node as SourceFile).trim()
        : printer.printNode(node).trim()
}

function wrap(text: string, kind: TsSnippetKind) {
    switch (kind) {
        case "type":
            return `type __ = ${text};`
        case "member":
            return `interface __ {\n${text}\n}`
        case "statement":
            return text
    }
}

function unwrap(file: SourceFile, kind: TsSnippetKind, text: string): string {
    const fail = (): never => {
        throw new Error(`Could not parse expected ${kind} snippet:\n${text}`)
    }
    const [first] = file.statements
    switch (kind) {
        case "type":
            if (file.statements.length !== 1 || !first || !isTypeAliasDeclaration(first)) {
                return fail()
            }
            return printTs(first.type)
        case "member":
            if (
                file.statements.length !== 1 ||
                !first ||
                !isInterfaceDeclaration(first) ||
                first.members.length !== 1
            ) {
                return fail()
            }
            return printTs(first.members[0])
        case "statement":
            return file.statements.map(statement => printTs(statement)).join("\n")
    }
}

/**
 * Parses a TypeScript snippet and prints it back, so formatting differences in the
 * expected text don't matter when comparing against a printed AST.
 */
export function normalizeTs(text: string, kind: TsSnippetKind = "type"): string {
    const retained = getApi().createSourceFile("/__expected.ts", wrap(text, kind))
    try {
        return unwrap(retained.sourceFile, kind, text)
    } finally {
        retained.dispose()
    }
}

function isNode(value: unknown): value is Node {
    return !!value && typeof value === "object" && "kind" in value
}

function toNodeList(value: unknown): Node[] | undefined {
    if (!value || typeof value !== "object" || isNode(value) || !("length" in value)) {
        return undefined
    }
    const items = Array.from(value as ArrayLike<unknown>)
    return items.every(isNode) ? items : undefined
}

expect.extend({
    toBeTs(received: unknown, expected: string, kind: TsSnippetKind = "type") {
        if (!isNode(received)) {
            return {
                pass: false,
                message: () => `expected a TypeScript AST node, received ${this.utils.printReceived(received)}`
            }
        }
        const actualText = printTs(received)
        const expectedText = normalizeTs(expected, kind)
        const pass = actualText === expectedText
        return {
            pass,
            message: () =>
                pass
                    ? `expected node not to print as:\n  ${this.utils.printExpected(expectedText)}`
                    : `expected node to print as TypeScript ${kind}:\n` +
                      this.utils.printDiffOrStringify(expectedText, actualText, "Expected", "Received", true)
        }
    },
    toBeTss(received: unknown, expected: readonly string[], kind: TsSnippetKind = "type") {
        const nodes = toNodeList(received)
        if (!nodes) {
            return {
                pass: false,
                message: () =>
                    `expected an array of TypeScript AST nodes, received ${this.utils.printReceived(received)}`
            }
        }
        const actualTexts = nodes.map(node => printTs(node))
        const expectedTexts = expected.map(text => normalizeTs(text, kind))
        const pass = this.equals(actualTexts, expectedTexts)
        return {
            pass,
            message: () =>
                pass
                    ? `expected nodes not to print as:
  ${this.utils.printExpected(expectedTexts)}`
                    : `expected ${expectedTexts.length} node(s) to print as TypeScript ${kind}s:
` +
                      this.utils.printDiffOrStringify(expectedTexts, actualTexts, "Expected", "Received", true)
        }
    }
})

declare module "expect" {
    interface Matchers<R> {
        /** Prints the received AST node and compares it with the normalized TypeScript snippet. */
        toBeTs(expected: string, kind?: TsSnippetKind): R
        /** Prints each received AST node and compares the list, in order, with the normalized snippets. */
        toBeTss(expected: readonly string[], kind?: TsSnippetKind): R
    }
}

declare global {
    // eslint-disable-next-line @typescript-eslint/no-namespace
    namespace jest {
        interface Matchers<R> {
            /** Prints the received AST node and compares it with the normalized TypeScript snippet. */
            toBeTs(expected: string, kind?: TsSnippetKind): R
            /** Prints each received AST node and compares the list, in order, with the normalized snippets. */
            toBeTss(expected: readonly string[], kind?: TsSnippetKind): R
        }
    }
}
