import { ZsThis, zs } from "@lib"
import { z } from "zod"
import { A, B, C, D, E, F, G, cases, mapped, ts } from "./helpers.js"
import type { $ZsMonoLike } from "@lib"

const fn = zs.fun
const self = ZsThis.create()
/** `subject extends test ? yes : no` */
const cond = (subject: $ZsMonoLike, test: $ZsMonoLike, yes: $ZsMonoLike, no: $ZsMonoLike) =>
    zs
        .if(subject)
        .extends(() => test)
        .true(() => yes)
        .false(no)
const lookup = (target: $ZsMonoLike, key: $ZsMonoLike) => zs.lookup(target, key as never)
const key = (value: string) => z.literal(value)

cases("conditional types", [
    ts(cond(A, B, C, D), "A extends B ? C : D"),
    ts(cond(A, B, C, cond(D, E, F, G)), "A extends B ? C : D extends E ? F : G"),
    // a conditional true branch, or a function extends type, needs no parentheses
    ts(cond(A, B, cond(C, D, E, F), G), "A extends B ? C extends D ? E : F : G"),
    ts(cond(cond(A, B, C, D), A, B, C), "(A extends B ? C : D) extends A ? B : C"),
    ts(
        z.union([cond(A, B, C, D), cond(B, A, D, C)]),
        "(A extends B ? C : D) | (B extends A ? D : C)"
    ),
    ts(
        z.intersection(cond(A, B, C, D), cond(B, A, D, C)),
        "(A extends B ? C : D) & (B extends A ? D : C)"
    ),
    ts(
        zs.forall("T").define(({ T }) => fn(T).returns(cond(T, A, B, C))),
        "<T>(arg0: T) => T extends A ? B : C"
    ),
    ts(cond(A, cond(B, C, D, E), F, G), "A extends (B extends C ? D : E) ? F : G"),
    ts(cond(A, fn().returns(B), C, D), "A extends () => B ? C : D"),
    ts(cond(fn().returns(A), B, C, D), "(() => A) extends B ? C : D")
])

cases("keyof", [
    ts(zs.keyof(A), "keyof A"),
    ts(zs.keyof(A.and(B)), "keyof (A & B)"),
    ts(zs.keyof(A.or(B)), "keyof (A | B)"),
    ts(zs.keyof(z.object({ a: A })), "keyof { a: A }"),
    ts(zs.keyof(self), "keyof this"),
    ts(zs.keyof(mapped("Key", B, () => A)), "keyof { [Key in B]: A }"),
    ts(zs.keyof(zs.keyof(A)), "keyof keyof A"),
    ts(zs.keyof(z.array(A)), "keyof A[]"),
    ts(zs.keyof(fn().returns(A)), "keyof (() => A)")
])

cases("lookup", [
    ts(lookup(A, key("a")), 'A["a"]'),
    ts(lookup(A.or(B), key("a")), '(A | B)["a"]'),
    ts(lookup(A.and(B), key("a")), '(A & B)["a"]'),
    ts(lookup(lookup(A, key("a")), key("b")), 'A["a"]["b"]'),
    ts(lookup(A, zs.keyof(A)), "A[keyof A]"),
    ts(lookup(lookup(A, zs.keyof(A)), key("b")), 'A[keyof A]["b"]'),
    ts(lookup(A, z.literal(["a", "b"])), 'A["a" | "b"]'),
    ts(lookup(A, z.number()), "A[number]"),
    ts(lookup(A, z.literal(0)), "A[0]"),
    ts(lookup(A, B), "A[B]"),
    ts(lookup(self, key("a")), 'this["a"]'),
    ts(lookup(fn().returns(A), key("a")), '(() => A)["a"]'),
    ts(lookup(zs.keyof(A), key("a")), '(keyof A)["a"]'),
    ts(lookup(z.array(A), key("a")), 'A[]["a"]')
])

cases("this", [
    ts(self, "this"),
    ts(fn().returns(self), "() => this"),
    ts(self.or(A), "this | A"),
    ts(z.array(self), "this[]"),
    ts(z.object({ a: self }), "{ a: this }")
])
