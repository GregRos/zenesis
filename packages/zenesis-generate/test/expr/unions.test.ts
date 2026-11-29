import { zs } from "@lib"
import { z } from "zod"
import { A, B, C, D, cases, ts } from "./helpers.js"

const fn = (returns: z.ZodType) => zs.fun().returns(returns)
const cond = zs
    .if(A)
    .extends(() => B)
    .true(() => C)
    .false(D)

cases("arrays", [
    ts(z.array(A), "A[]"),
    ts(z.array(z.array(A)), "A[][]"),
    ts(z.array(z.tuple([A])), "[A][]"),
    ts(z.array(z.object({ a: A })), "{ a: A }[]"),
    // composite element types need parentheses
    ts(z.array(A.or(B)), "(A | B)[]"),
    ts(z.array(A.and(B)), "(A & B)[]"),
    ts(z.array(zs.keyof(A)), "(keyof A)[]"),
    ts(z.array(fn(A)), "(() => A)[]"),
    ts(z.array(cond), "(A extends B ? C : D)[]"),
    ts(z.array(z.array(A.or(B))), "(A | B)[][]")
])

cases("unions", [
    ts(z.union([A, B]), "A | B"),
    ts(z.union([B, A]), "B | A"),
    ts(z.union([A, B, C, D]), "A | B | C | D"),
    ts(z.union([z.union([A, B]), z.union([C, D])]), "(A | B) | (C | D)"),
    ts(z.union([A.and(B), C]), "(A & B) | C"),
    ts(z.union([A, B.and(C)]), "A | (B & C)"),
    ts(z.union([A, z.null()]), "A | null"),
    ts(z.union([A, z.undefined()]), "A | undefined"),
    ts(z.union([fn(A), B]), "(() => A) | B"),
    ts(z.union([cond, B]), "(A extends B ? C : D) | B")
])

cases("intersections", [
    ts(z.intersection(A, B), "A & B"),
    ts(z.intersection(B, A), "B & A"),
    // z.intersection is binary, so chained .and() nests and keeps its grouping
    ts(A.and(B).and(C).and(D), "((A & B) & C) & D"),
    ts(z.intersection(A.and(B), C.and(D)), "(A & B) & (C & D)"),
    ts(z.intersection(A.or(B), C), "(A | B) & C"),
    ts(z.intersection(A.or(B), C.or(D)), "(A | B) & (C | D)"),
    ts(z.intersection(fn(A), B), "(() => A) & B")
])
