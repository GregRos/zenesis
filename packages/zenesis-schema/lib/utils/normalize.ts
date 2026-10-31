import { ZodFunction, ZodTuple } from "zod"
import { ZsTypeKind } from "../core/type-kind"
import { ZsFunction } from "../expressions/function"
import type { ZsMonoLike } from "../core/mono-type"

export function convertZodFunctionToZsFunction<
    Args extends ZodTuple<any, any>,
    Returns extends ZsMonoLike
>(zodFunction: ZodFunction<Args, Returns>): ZsFunction<Args, Returns> {
    const zsFunction = new ZsFunction({
        type: ZsTypeKind.ZsFunction,
        args: zodFunction.def.input,
        returns: zodFunction.def.output
    })
    return zsFunction
}
