import { zs, type ZsModifierState } from "@lib"
import { z } from "zod"
import { A, B, C, D, cases, decls, mapped, notImplemented, ts } from "./helpers.js"

const key = (value: string) => z.literal(value)
const lookup = zs.lookup as (target: unknown, key: unknown) => ReturnType<typeof zs.lookup>
const cond = zs
    .if(A)
    .extends(() => B)
    .true(() => C)
    .false(D)

cases("mapped types", [
    ts(
        mapped("Key", B, () => A),
        "{ [Key in B]: A }"
    ),

    ts(
        mapped("Key", A, key => key),
        "{ [Key in A]: Key }"
    ),

    ts(
        mapped("Key", zs.keyof(B), () => A),
        "{ [Key in keyof B]: A }"
    ),
    // homomorphic

    ts(
        mapped("Key", zs.keyof(A), key => lookup(A, key)),
        "{ [Key in keyof A]: A[Key] }"
    ),

    ts(
        mapped("Key", z.literal(["a", "b"]), () => A),
        '{ [Key in "a" | "b"]: A }'
    )
])

const readonlyText: Record<string, string> = {
    null: "",
    normal: "readonly ",
    "+": "+readonly ",
    "-": "-readonly "
}
const optionalText: Record<string, string> = { null: "", normal: "?", "+": "+?", "-": "-?" }
const states: ZsModifierState[] = [null, "normal", "+", "-"]

// Every readonly × optional combination
cases(
    "mapped type modifiers",
    states.flatMap(readonly =>
        states.map(optional =>
            ts(
                mapped("Key", B, () => A, { readonly, optional }),
                `{ ${readonlyText[String(readonly)]}[Key in B]${optionalText[String(optional)]}: A }`
            )
        )
    )
)

cases("mapped type `as` clauses", [
    ts(
        mapped("Key", B, () => A, { as: () => key("") }),
        '{ [Key in B as ""]: A }'
    ),
    ts(
        mapped("Key", B, () => A, { as: () => z.literal(["a", "b"]) }),
        '{ [Key in B as "a" | "b"]: A }'
    ),
    ts(
        mapped("Key", A, key => key, { as: key => lookup(key, z.literal("key")) }),
        '{ [Key in A as Key["key"]]: Key }'
    ),
    ts(
        mapped("Key", A, key => key, { as: key => zs.keyof(key) }),
        "{ [Key in A as keyof Key]: Key }"
    ),
    ts(
        mapped("Key", B, key => key, {
            as: key =>
                zs
                    .if(key)
                    .extends(() => A)
                    .true(() => key)
                    .false(z.never())
        }),
        "{ [Key in B as Key extends A ? Key : never]: Key }"
    ),
    // template literals with zenesis parts aren't supported: z.templateLiteral rejects them
    // when the schema is created ("Invalid template literal part, no pattern found")
    notImplemented("{ [Key in B as `_${Key}`]: A }")
])

cases("mapped type values", [
    ts(
        mapped("Key", B, key => key.or(A)),
        "{ [Key in B]: Key | A }"
    ),

    ts(
        mapped("Key", A, key => z.array(key)),
        "{ [Key in A]: Key[] }"
    ),

    ts(
        mapped("Key", A, key => zs.fun().returns(key)),
        "{ [Key in A]: () => Key }"
    ),

    ts(
        mapped("Key", D, key =>
            zs
                .if(key)
                .extends(() => A)
                .true(() => B)
                .false(C)
        ),
        "{ [Key in D]: Key extends A ? B : C }"
    ),

    ts(
        mapped("Key", A.or(B), key => key),
        "{ [Key in A | B]: Key }"
    ),

    ts(
        mapped("Key", A.and(B), key => key),
        "{ [Key in A & B]: Key }"
    ),
    ts(
        mapped("Key", B, () => cond),
        "{ [Key in B]: A extends B ? C : D }"
    )
])

cases("nested mapped types", [
    ts(
        mapped(
            "Key",
            A,
            outer => mapped("Key2", outer, inner => outer.or(inner), { as: () => key("") }),
            { as: () => key("") }
        ),
        '{ [Key in A as ""]: { [Key2 in Key as ""]: Key | Key2 } }'
    ),
    ts(
        mapped(
            "Key",
            mapped("Key2", B, () => A, { as: () => key("") }),
            () => A,
            {
                as: () => key("")
            }
        ),
        '{ [Key in { [Key2 in B as ""]: A } as ""]: A }'
    )
])

cases("mapped types in other positions", [
    ts(z.array(mapped("Key", B, () => A)), "{ [Key in B]: A }[]"),
    ts(mapped("Key", C, () => A).or(B), "{ [Key in C]: A } | B"),
    ts(decls.G1.make(mapped("Key", B, () => A)), "G1<{ [Key in B]: A }>")
])
