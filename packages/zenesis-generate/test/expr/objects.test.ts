import { zs } from "@lib"
import { z } from "zod"
import { A, B, C, cases, ts } from "./helpers.js"

cases("object types", [
    ts(z.object({}), "{}"),
    ts(z.object({ a: A }), "{ a: A }"),
    ts(z.object({ a: A.readonly() }), "{ readonly a: A }"),
    ts(z.object({ a: A.exactOptional() }), "{ a?: A }"),
    ts(z.object({ a: A.exactOptional().readonly() }), "{ readonly a?: A }"),
    ts(z.object({ a: A.optional() }), "{ a?: A | undefined }"),
    ts(z.object({ a: A.optional().readonly() }), "{ readonly a?: A | undefined }"),
    ts(z.object({ a: A, b: B }), "{ a: A; b: B }"),
    ts(z.object({ a: zs.fun().returns(A) }), "{ a: () => A }"),
    ts(z.object({ a: zs.forall("T").define(({ T }) => zs.fun().returns(T)) }), "{ a: <T>() => T }"),
    ts(z.object({ a: A.or(B) }), "{ a: A | B }"),
    ts(z.object({ a: A.and(B) }), "{ a: A & B }"),
    ts(z.object({ a: z.array(A) }), "{ a: A[] }"),
    ts(z.object({ a: z.tuple([A, B]) }), "{ a: [A, B] }")
])

cases("object property modifier order", [
    ts(z.object({ a: A.optional().readonly() }), "{ readonly a?: A | undefined }"),
    ts(z.object({ a: A.readonly().optional() }), "{ readonly a?: A | undefined }"),
    // mixed wrappers: any non-exact optional adds `| undefined`
    ts(z.object({ a: A.exactOptional().optional() }), "{ a?: A | undefined }"),
    ts(z.object({ a: A.optional().exactOptional() }), "{ a?: A | undefined }"),
    ts(z.object({ a: A.exactOptional().exactOptional() }), "{ a?: A }"),
    ts(z.object({ a: A.exactOptional().readonly().optional() }), "{ readonly a?: A | undefined }")
])

cases("object property names", [
    ts(z.object({ "a-b": A }), '{ "a-b": A }'),
    ts(z.object({ "": A }), '{ "": A }'),
    ts(z.object({ "1": A }), "{ 1: A }"),
    ts(z.object({ "has space": A }), '{ "has space": A }'),
    // reserved words are valid property names
    ts(z.object({ class: A }), "{ class: A }"),
    ts(z.object({ $a: A, _b: B }), "{ $a: A; _b: B }")
])

cases("object catchall", [
    // plain and strict objects (catchall never) emit no index signature
    ts(z.object({ a: A }), "{ a: A }"),
    ts(z.strictObject({ a: A }), "{ a: A }"),
    ts(z.object({ a: A }).catchall(z.never()), "{ a: A }"),
    // unknown / any accept every property type, so one literal is valid
    ts(z.looseObject({ a: A }), "{ a: A; [key: string]: unknown }"),
    ts(z.object({ a: A }).passthrough(), "{ a: A; [key: string]: unknown }"),
    ts(z.object({ a: A }).catchall(z.any()), "{ a: A; [key: string]: any }"),
    ts(z.object({}).catchall(B), "{ [key: string]: B }"),
    // any other catchall is split off, since `{ a: A; [key: string]: B }` is TS2411 unless A extends B
    ts(z.object({ a: A }).catchall(B), "{ a: A } & { [key: string]: B }"),
    ts(z.object({ a: A.exactOptional() }).catchall(B), "{ a?: A } & { [key: string]: B }"),
    ts(z.object({ a: A }).catchall(B.or(C)), "{ a: A } & { [key: string]: B | C }"),
    ts(z.object({ a: z.looseObject({}) }), "{ a: { [key: string]: unknown } }")
])

cases("nested object types", [
    ts(z.object({ a: z.object({ b: B }) }), "{ a: { b: B } }"),
    ts(z.object({ a: z.object({ b: z.object({ c: C }) }) }), "{ a: { b: { c: C } } }"),
    ts(z.object({ a: z.object({ b: B }).exactOptional() }), "{ a?: { b: B } }"),
    ts(z.object({ a: z.array(z.object({ b: B })) }), "{ a: { b: B }[] }"),
    ts(z.object({ a: z.tuple([z.object({ b: B })]) }), "{ a: [{ b: B }] }")
])
