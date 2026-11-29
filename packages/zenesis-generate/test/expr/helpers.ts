import "../ts-text.js"
import { describe, expect, it } from "@jest/globals"
import {
    TsSourceBuilder,
    ZsMapped,
    ZsWorld,
    type $ZsMonoLike,
    type ZsMappedKeyRef,
    type ZsModifierState
} from "@lib"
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
export const E = world.ambient("E")
export const F = world.ambient("F")
export const G = world.ambient("G")

/**
 * Declarations to reference, in a file of their own. Referencing them from a test's file prints
 * their names (and adds an import, which these tests ignore).
 */
export const decls = world
    .file(function* () {
        yield this.class(function* () {}).Declare("SomeClass")
        yield this.interface(function* () {}).Declare("SomeInterface")
        yield this.typeAlias(() => A).Declare("SomeTypeAlias")
        yield this.enum({ First: "first" }).Declare("SomeEnum")
        yield this.forall("T")
            .class(function* () {})
            .Declare("SomeGenericClass")
        yield this.forall("T")
            .interface(function* () {})
            .Declare("SomeGenericInterface")
        yield this.forall("T")
            .typeAlias(({ vars }) => vars.T)
            .Declare("SomeGenericTypeAlias")
        /** Generic aliases with one and two parameters, for instantiation tests. */
        yield this.forall("T")
            .typeAlias(({ vars }) => vars.T)
            .Declare("G1")
        yield this.forall("T", "U")
            .typeAlias(({ vars }) => vars.T)
            .Declare("G2")
    })
    .Declare("decls.ts")

export const SomeImport = world.external("some-library").import("SomeImport")

export interface MappedOptions {
    /** The `as` clause, given the key variable. */
    readonly as?: (key: ZsMappedKeyRef) => $ZsMonoLike
    readonly readonly?: ZsModifierState
    readonly optional?: ZsModifierState
}

/** `{ [name in in_ as options.as(name)]: value(name) }`, with optional modifiers. */
export function mapped(
    name: string,
    in_: $ZsMonoLike,
    value: (key: ZsMappedKeyRef) => $ZsMonoLike,
    options: MappedOptions = {}
): ZsMapped {
    // the builder's types depend on whether `in_` is statically a key type, which it never is here
    let builder = ZsMapped.create(name).in(in_ as never) as unknown as ZsMapped
    if (options.as) {
        builder = builder.as(options.as as never)
    }
    let result = builder.to(value as never) as ZsMapped
    if (options.readonly !== undefined) {
        result = result.modify("readonly", options.readonly)
    }
    if (options.optional !== undefined) {
        result = result.modify("optional", options.optional)
    }
    return result
}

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
    /**
     * - `test`: runs normally
     * - `bug`: describes correct behavior the generator doesn't have yet; runs as `it.failing`
     * - `todo`: describes something deliberately not supported; never runs
     */
    readonly kind: "test" | "bug" | "todo"
}

/** A row expecting `schema` to generate `expected`. Titled with the expected TypeScript. */
export function ts(schema: $ZsMonoLike, expected: string): Case {
    return {
        title: expected,
        check: () => expect(generate(schema)).toBeTs(expected),
        at: new Error(),
        kind: "test"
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
        kind: "test"
    }
}

/**
 * Marks a row as a known bug. It runs with `it.failing`, so it passes while the generator is wrong
 * and fails once it's fixed, prompting you to drop the `bug()`.
 */
export function bug(row: Case): Case {
    return { ...row, kind: "bug" }
}

/**
 * A row for TypeScript zenesis deliberately doesn't support. It takes only the TypeScript, since
 * there may be no way to build the schema, and is reported as a todo, so it neither passes nor
 * fails.
 */
export function notImplemented(expected: string): Case {
    return {
        title: expected,
        check: () => {},
        at: new Error(),
        kind: "todo"
    }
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

/**
 * One test per row. Known-bug rows run as `it.failing` with a "BUG:" prefix; not-implemented rows
 * are `it.todo` with a "NOT IMPLEMENTED:" prefix.
 */
export function cases(title: string, rows: readonly Case[]) {
    describe(title, () => {
        for (const row of rows) {
            switch (row.kind) {
                case "test":
                    it(row.title, () => run(row))
                    break
                case "bug":
                    it.failing(`BUG: ${row.title}`, () => run(row))
                    break
                case "todo":
                    it.todo(`NOT IMPLEMENTED: ${row.title}`)
                    break
            }
        }
    })
}
