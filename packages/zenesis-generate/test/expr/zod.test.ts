import { z } from "zod"
import { A, B, cases, throws, ts } from "./helpers.js"

/** A fallback value for A, whose output type is unknown. */
const value = "value" as never

cases("nonoptional", [
    // always Exclude<T, undefined> (Zod's NoUndefined<T>), never simplified
    ts(A.nonoptional(), "Exclude<A, undefined>"),
    ts(A.optional().nonoptional(), "Exclude<A | undefined, undefined>"),
    ts(z.object({ a: A.optional().nonoptional() }), "{ a: Exclude<A | undefined, undefined> }"),
    ts(z.object({ a: A.nonoptional().optional() }), "{ a?: Exclude<A, undefined> | undefined }")
])

cases("wrappers that don't change the type", [
    ts(A.default(value), "A"),
    ts(A.prefault(value), "A"),
    ts(A.catch(value), "A"),
    ts(
        z.lazy(() => A),
        "A"
    ),
    ts(
        A.refine(() => true),
        "A"
    ),
    ts(z.string().check(z.minLength(1)), "string"),
    ts(A.describe("description"), "A"),
    ts(A.meta({ title: "Title" }), "A"),
    ts(A.brand<"Brand">(), "A"),
    ts(z.string().min(1), "string"),
    ts(z.number().int(), "number"),
    ts(A.optional().default(value), "A | undefined"),
    ts(z.object({ a: A.default(value) }), "{ a: A }")
])

cases("zod nodes with synonymous types", [
    ts(A.optional(), "A | undefined"),
    ts(A.exactOptional(), "A | undefined"),
    ts(A.nullable(), "A | null"),
    // nested unions keep their grouping
    ts(A.optional().nullable(), "(A | undefined) | null"),
    ts(A.nullable().optional(), "(A | null) | undefined"),
    ts(
        z.discriminatedUnion("k", [
            z.object({ k: z.literal("a") }),
            z.object({ k: z.literal("b") })
        ]),
        '{ k: "a" } | { k: "b" }'
    )
])

const recursive: z.ZodType = z.lazy(() => recursive)

cases("unsupported zod nodes", [
    throws("pipe", A.pipe(B), "Zod pipeline (created by .pipe())"),
    throws(
        "transform",
        z.string().transform(text => text.length),
        "Zod pipeline (created by .transform())"
    ),
    throws(
        "preprocess",
        z.preprocess(input => input, A),
        "Zod pipeline (created by z.preprocess())"
    ),
    throws(
        "codec",
        z.codec(z.string(), z.number(), {
            decode: text => Number(text),
            encode: number => String(number)
        }),
        "Zod pipeline (created by z.codec())"
    ),
    throws(
        "bare transform",
        z.transform(input => input),
        "Zod transform"
    ),
    throws(
        "custom",
        z.custom(() => true)
    ),
    throws("file", z.file()),
    throws("success", z.success(A)),
    throws("zod-only cycle", recursive, "Circular schema reference")
])
