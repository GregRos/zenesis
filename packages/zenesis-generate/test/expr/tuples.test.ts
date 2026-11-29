import { zs } from "@lib"
import { z } from "zod"
import { A, B, C, cases, ts } from "./helpers.js"

cases("tuples", [
    ts(z.tuple([]), "[]"),
    ts(z.tuple([A]), "[A]"),
    ts(z.tuple([A, B, C]), "[A, B, C]"),
    ts(z.tuple([A], B), "[A, ...B[]]"),
    ts(z.tuple([]).rest(A), "[...A[]]"),
    ts(z.tuple([]).rest(A.or(B)), "[...(A | B)[]]")
])

cases("optional tuple elements", [
    ts(z.tuple([A.optional()]), "[A?]"),
    ts(z.tuple([A, B.optional()]), "[A, B?]"),
    ts(z.tuple([A.optional(), B.optional()]), "[A?, B?]"),
    ts(z.tuple([A, B.optional()], C), "[A, B?, ...C[]]")
])

cases("nested tuples", [
    ts(z.tuple([z.tuple([A]), B]), "[[A], B]"),
    ts(z.tuple([z.array(A), B]), "[A[], B]"),
    ts(z.tuple([z.object({ a: A })]), "[{ a: A }]"),
    ts(z.tuple([zs.fun().returns(A)]), "[() => A]")
])
