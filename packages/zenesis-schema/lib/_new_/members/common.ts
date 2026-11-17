import type { z } from "zod"
import type { ZsMonoLike } from "../../core/mono-type.js"
import { zenesisError } from "../../errors.js"
import type { OrderedIntersection } from "../../utils/type-manipulation.js"
import type { ZsFunctionLike } from "../../utils/unions.js"

export type { Access } from "../../members/common.js"
export type { ZsFunctionLike } from "../../utils/unions.js"
export type ZsOverloads = readonly ZsFunctionLike[]
export type ZsShapedType = ZsMonoLike & {
    readonly shape: Record<string, ZsMonoLike>
}

export type ZsOverloadOutput<Overloads extends ZsOverloads> =
    OrderedIntersection<{
        -readonly [Index in keyof Overloads]: z.output<Overloads[Index]>
    }>

type ConstructSignature<Function> = Function extends (
    ...args: infer Args
) => infer Result
    ? new (...args: Args) => Result
    : never

export type ZsConstructOutput<Overloads extends ZsOverloads> =
    OrderedIntersection<{
        -readonly [Index in keyof Overloads]: ConstructSignature<
            z.output<Overloads[Index]>
        >
    }>

export function copyOverloads<Overloads extends ZsOverloads>(
    overloads: Overloads
): Readonly<Overloads> {
    if (overloads.length === 0) {
        return zenesisError({
            code: "member/empty-overloads",
            message: "At least one overload is required."
        })
    }
    return Object.freeze([...overloads]) as Readonly<Overloads>
}
