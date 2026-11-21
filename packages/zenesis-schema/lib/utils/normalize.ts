import { ZodFunction, ZodTuple } from "zod"
import { ZsTypeKind } from "../core/type-kind.js"
import { ZsFunction } from "../expressions/function.js"
import type { ZsMonoLike } from "../core/constraints.js"

export function convertZodFunctionToZsFunction<
    Args extends ZodTuple<any, any>,
    Returns extends ZsMonoLike
>(zodFunction: ZodFunction<Args, Returns>): ZsFunction<Args, Returns> {
    const zsFunction = new ZsFunction({
        zsType: ZsTypeKind.ZsFunction,
        args: zodFunction.def.input,
        returns: zodFunction.def.output
    })
    return zsFunction
}
