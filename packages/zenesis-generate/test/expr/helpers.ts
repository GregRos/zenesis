import "../ts-text.js"
import { describe, expect, it } from "@jest/globals"
import { TsSourceBuilder, ZsWorld, type $ZsMonoLike } from "@lib"
import type { TypeAliasDeclaration, TypeNode } from "@typescript/native/ast"

/**
 * Expression tests generate `type __ = <schema>` in a throwaway file and compare the alias's type
 * node with the expected TypeScript (formatting-insensitive, via `toBeTs`).
 */
const world = ZsWorld.create("expr")
const builder = new TsSourceBuilder({ root: "/" })
let nextFile = 0

/** Synthetic ambient types; they print as bare names and need no imports. */
export const A = world.ambient("A")
export const B = world.ambient("B")
export const C = world.ambient("C")
export const D = world.ambient("D")

/** Generates the type expression for `schema`. */
export function generate(schema: $ZsMonoLike): TypeNode {
    const file = world
        .file(function* () {
            yield this.typeAlias(() => schema).Declare("__")
        })
        .Declare(`expr-${nextFile++}.ts`)
    const alias = builder._buildBlueprint(file).declarations.get("__") as TypeAliasDeclaration
    return alias.type
}

/** A table row: a schema, what generating it should do, and where the row was written. */
export interface Case {
    readonly title: string
    readonly check: () => void
    readonly at: Error
    /** A known bug: the row describes correct behavior that the generator doesn't have yet. */
    readonly bug: boolean
}

/** A row expecting `schema` to generate `expected`. Titled with the expected TypeScript. */
export function ts(schema: $ZsMonoLike, expected: string): Case {
    return {
        title: expected,
        check: () => expect(generate(schema)).toBeTs(expected),
        at: new Error(),
        bug: false
    }
}

/**
 * A row expecting generating `schema` to throw. With `message`, the error's message must match it
 * (a substring or a pattern); without it, any error passes.
 */
export function throws(label: string, schema: $ZsMonoLike, message?: string | RegExp): Case {
    return {
        title: `${label} throws`,
        check: () => expect(() => generate(schema)).toThrow(message),
        at: new Error(),
        bug: false
    }
}

/**
 * Marks a row as a known bug. It runs with `it.failing`, so it passes while the generator is wrong
 * and fails once it's fixed, prompting you to drop the `bug()`.
 */
export function bug(row: Case): Case {
    return { ...row, bug: true }
}

/** Swaps the error's stack for the row's, keeping the message, so the code frame shows the row. */
function rethrowAt(error: unknown, at: Error): never {
    if (error instanceof Error && at.stack) {
        // drop the "Error" line and the frame of the row helper itself
        const frames = at.stack.split("\n").slice(2)
        error.stack = [error.message, ...frames].join("\n")
    }
    throw error
}

function run({ check, at }: Case) {
    try {
        check()
    } catch (error) {
        rethrowAt(error, at)
    }
}

/** One test per row. Known-bug rows run as `it.failing`, titled with a "BUG:" prefix. */
export function cases(title: string, rows: readonly Case[]) {
    describe(title, () => {
        for (const row of rows) {
            if (row.bug) {
                it.failing(`BUG: ${row.title}`, () => run(row))
            } else {
                it(row.title, () => run(row))
            }
        }
    })
}
