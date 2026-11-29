import { z } from "zod"
import { cases, throws, ts } from "./helpers.js"

cases("string literals", [
    ts(z.literal("a"), '"a"'),
    ts(z.literal(""), '""'),
    ts(z.literal("it's"), `"it's"`),
    ts(z.literal('say "hi"'), '"say \\"hi\\""'),
    ts(z.literal("back\\slash"), '"back\\\\slash"'),
    ts(z.literal("line\nbreak"), '"line\\nbreak"'),
    ts(z.literal("ünïcødé"), '"ünïcødé"')
])

cases("number literals", [
    ts(z.literal(0), "0"),
    ts(z.literal(1), "1"),
    ts(z.literal(-1), "-1"),
    ts(z.literal(1.5), "1.5"),
    ts(z.literal(-1.5), "-1.5")
])

cases("bigint literals", [
    ts(z.literal(0n), "0n"),
    ts(z.literal(1n), "1n"),
    ts(z.literal(-1n), "-1n")
])

cases("keyword literals", [
    ts(z.literal(true), "true"),
    ts(z.literal(false), "false"),
    ts(z.literal(null), "null"),
    ts(z.null(), "null"),
    ts(z.literal(undefined), "undefined")
])

cases("multi-value literals", [
    ts(z.literal(["a", "b"]), '"a" | "b"'),
    ts(z.literal([1, "a", true]), '1 | "a" | true'),
    // no values accepts nothing
    ts(z.literal([]), "never")
])

cases("enums", [
    ts(z.enum(["a"]), '"a"'),
    ts(z.enum(["a", "b", "c"]), '"a" | "b" | "c"'),
    ts(z.enum([] as unknown as ["a"]), "never")
])

cases("primitives", [
    ts(z.string(), "string"),
    ts(z.number(), "number"),
    ts(z.boolean(), "boolean"),
    ts(z.bigint(), "bigint"),
    ts(z.symbol(), "symbol"),
    ts(z.any(), "any"),
    ts(z.unknown(), "unknown"),
    ts(z.never(), "never"),
    ts(z.void(), "void"),
    ts(z.undefined(), "undefined"),
    // TypeScript has no NaN literal type
    ts(z.nan(), "number")
])

/**
 * A literal of a value z.literal's type rejects, smuggled past it to reach the generator. The value
 * is wrapped in a list so that z.literal doesn't read an array as its list of values.
 */
const unchecked = (value: unknown) => z.literal([value] as string[])

cases("unsupported literal values", [
    throws("symbol", unchecked(Symbol("s")), "Unsupported literal value: Symbol(s)"),
    throws("object", unchecked({}), "Unsupported literal value: an object"),
    throws("array", unchecked([]), "Unsupported literal value: an array"),
    throws(
        "function",
        unchecked(() => 1),
        "Unsupported literal value"
    ),
    // TypeScript has no literal types for these
    throws("NaN", z.literal(NaN), "Unsupported literal value: NaN"),
    throws("Infinity", z.literal(Infinity), "Unsupported literal value: Infinity"),
    throws("-Infinity", z.literal(-Infinity), "Unsupported literal value: -Infinity"),
    throws("NaN among other values", z.literal([1, NaN]), "Unsupported literal value: NaN")
])
