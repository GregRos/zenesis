import { zs } from "@lib"
import { z } from "zod"
import { A, B, C, D, cases, throws, ts } from "./helpers.js"

const fn = zs.fun
const cond = zs
    .if(A)
    .extends(() => B)
    .true(() => C)
    .false(D)

cases("functions", [
    ts(fn().returns(A), "() => A"),
    ts(fn(A).returns(B), "(arg0: A) => B"),
    ts(fn(A, B).returns(C), "(arg0: A, arg1: B) => C"),
    ts(fn().rest(A).returns(B), "(...arg0: A[]) => B"),
    ts(fn(A).rest(B).returns(C), "(arg0: A, ...arg1: B[]) => C"),
    ts(fn(fn().returns(A)).returns(A), "(arg0: () => A) => A"),
    ts(fn(A).returns(fn(B).returns(B)), "(arg0: A) => (arg0: B) => B"),
    ts(fn().rest(A.or(B)).returns(C), "(...arg0: (A | B)[]) => C")
])

cases("function return types", [
    ts(fn().returns(A.or(B)), "() => A | B"),
    ts(fn().returns(A.and(B)), "() => A & B"),
    ts(fn().returns(fn().returns(A)), "() => () => A"),
    ts(fn().returns(cond), "() => A extends B ? C : D")
])

cases("optional parameters", [
    ts(fn(A.optional()).returns(B), "(arg0?: A) => B"),
    ts(fn(A, B.optional()).returns(C), "(arg0: A, arg1?: B) => C"),
    ts(fn(A.optional()).rest(B).returns(C), "(arg0?: A, ...arg1: B[]) => C")
])

cases("parameter names", [
    ts(fn(A.meta({ name: "value" })).returns(B), "(value: A) => B"),
    ts(fn(A.meta({ description: "value: some description" })).returns(B), "(value: A) => B"),
    ts(fn(A.meta({ description: "(not a name)" })).returns(B), "(arg0: A) => B"),
    ts(fn(A.meta({ name: "first" }), B).returns(C), "(first: A, arg1: B) => C"),
    ts(
        fn(A.meta({ name: "first" }))
            .rest(B.meta({ name: "rest" }))
            .returns(C),
        "(first: A, ...rest: B[]) => C"
    ),
    ts(fn(A.optional().meta({ name: "maybe" })).returns(B), "(maybe?: A) => B"),
    // deliberate: the name is read from the parameter schema itself, and the
    // optional wrapper is a different schema from the one carrying the meta
    ts(fn(A.meta({ name: "maybe" }).optional()).returns(B), "(arg0?: A) => B")
])

cases("zod functions", [
    ts(z.function({ input: [], output: A }), "() => A"),
    ts(z.function({ input: [A], output: B }), "(arg0: A) => B"),
    ts(z.function({ input: z.tuple([A], B), output: C }), "(arg0: A, ...arg1: B[]) => C")
])

const T = zs.forall("T")
const TU = zs.forall("T", "U")

cases("generic functions", [
    ts(
        T.define(({ T }) => fn(T).returns(A)),
        "<T>(arg0: T) => A"
    ),
    ts(
        T.define(({ T }) => fn(T).returns(T)),
        "<T>(arg0: T) => T"
    ),
    ts(
        TU.define(({ T, U }) => fn(T, U).returns(A)),
        "<T, U>(arg0: T, arg1: U) => A"
    ),
    ts(
        T.where("T", T => T.extends(A)).define(({ T }) => fn(T).returns(T)),
        "<T extends A>(arg0: T) => T"
    ),
    ts(
        TU.where("U", (U, { T }) => U.extends(T)).define(() => fn().returns(A)),
        "<T, U extends T>() => A"
    ),
    ts(
        T.where("T", T => T.extends(z.tuple([A], B))).define(({ T }) => fn(T).returns(A)),
        "<T extends [A, ...B[]]>(arg0: T) => A"
    ),
    ts(
        TU.where("U", (U, { T }) => U.extends(z.array(T))).define(({ T, U }) =>
            fn(T, U).returns(A)
        ),
        "<T, U extends T[]>(arg0: T, arg1: U) => A"
    ),
    ts(
        T.where("T", T => T.extends(cond)).define(() => fn().returns(A)),
        "<T extends A extends B ? C : D>() => A"
    ),
    ts(
        TU.define(({ T, U }) => fn(T).rest(U).returns(C)),
        "<T, U>(arg0: T, ...arg1: U[]) => C"
    ),
    ts(
        zs
            .forall("T")
            .define(({ T }) =>
                fn().returns(zs.forall("U").define(({ U }) => fn().returns(T.or(U))))
            ),
        "<T>() => <U>() => T | U"
    ),
    ts(
        zs.forall("T").define(({ T }) =>
            fn().returns(
                zs
                    .forall("U")
                    .where("U", U => U.extends(T))
                    .define(({ U }) => fn(T, U).returns(U))
            )
        ),
        "<T>() => <U extends T>(arg0: T, arg1: U) => U"
    ),
    ts(
        zs.forall("T").define(({ T }) =>
            fn(
                zs
                    .forall("U")
                    .where("U", U => U.extends(T))
                    .define(({ U }) => fn().returns(U))
            ).returns(T)
        ),
        "<T>(arg0: <U extends T>() => U) => T"
    ),
    ts(
        T.where("T", T => T.extends(zs.forall("U").define(({ U }) => fn().returns(U)))).define(
            ({ T }) => fn(T).returns(T)
        ),
        "<T extends <U>() => U>(arg0: T) => T"
    ),
    ts(
        T.where("T", T => T.extends(z.object({ a: A }))).define(({ T }) =>
            fn(T).returns(zs.lookup(T, z.literal("a")))
        ),
        '<T extends { a: A }>(arg0: T) => T["a"]'
    ),
    ts(
        T.where("T", T => T.extends(zs.keyof(A))).define(({ T }) => fn(T).returns(zs.lookup(A, T))),
        "<T extends keyof A>(arg0: T) => A[T]"
    ),
    ts(
        T.define(({ T }) => fn(T.optional()).returns(T)),
        "<T>(arg0?: T) => T"
    ),
    // the default constraint, unknown, is omitted
    ts(
        T.where("T", T => T.extends(z.unknown())).define(({ T }) => fn().returns(T)),
        "<T>() => T"
    )
])

cases("type parameter defaults", [
    ts(
        T.where("T", T => T.default(A)).define(({ T }) => fn().returns(T)),
        "<T = A>() => T"
    ),
    ts(
        T.where("T", T => T.extends(A).default(B)).define(({ T }) => fn().returns(T)),
        "<T extends A = B>() => T"
    ),
    ts(
        TU.where("U", (U, { T }) => U.default(T)).define(() => fn().returns(A)),
        "<T, U = T>() => A"
    ),
    ts(
        TU.where("T", T => T.default(A))
            .where("U", U => U.default(B))
            .define(() => fn().returns(A)),
        "<T = A, U = B>() => A"
    ),
    ts(
        T.where("T", T => T.default(zs.forall("U").define(({ U }) => fn().returns(U)))).define(
            ({ T }) => fn().returns(T)
        ),
        "<T = <U>() => U>() => T"
    ),
    ts(
        T.where("T", T => T.default(cond)).define(({ T }) => fn().returns(T)),
        "<T = A extends B ? C : D>() => T"
    )
])

cases("type parameter modifiers", [
    ts(
        T.where("T", T => T.const(true)).define(({ T }) => fn(T).returns(T)),
        "<const T>(arg0: T) => T"
    ),
    ts(
        T.where("T", T => T.const(true).extends(A)).define(({ T }) => fn(T).returns(T)),
        "<const T extends A>(arg0: T) => T"
    ),
    // variance is only valid on type parameters of declarations, not functions
    throws(
        "in",
        T.where("T", T => T.variance("in")).define(({ T }) => fn().returns(T)),
        "can't have a variance annotation (in)"
    ),
    throws(
        "out",
        T.where("T", T => T.variance("out")).define(({ T }) => fn().returns(T)),
        "can't have a variance annotation (out)"
    ),
    throws(
        "in out",
        T.where("T", T => T.variance("inout")).define(({ T }) => fn().returns(T)),
        "can't have a variance annotation (inout)"
    )
])

cases("type parameter shadowing", [
    // the inner T refers to the inner declaration
    ts(
        zs
            .forall("T")
            .define(() => fn().returns(zs.forall("T").define(({ T }) => fn().returns(T)))),
        "<T>() => <T>() => T"
    )
])
