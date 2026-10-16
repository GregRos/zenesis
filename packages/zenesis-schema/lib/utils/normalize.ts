import { ZodFunction, ZodTuple } from "zod"
import { ZodKindedAny as ZodTypeAny } from "../core/types"
import { ZsTypeKind } from "../core/type-kind"
import { ZsFunction } from "../expressions/function"

export function convertZodFunctionToZsFunction<
    Args extends ZodTuple<any, any>,
    Returns extends ZodTypeAny
>(zodFunction: ZodFunction<Args, Returns>): ZsFunction<Args, Returns> {
    const zsFunction = new ZsFunction({
        type: ZsTypeKind.ZsFunction,
        args: zodFunction._def.input,
        returns: zodFunction._def.output
    })
    return zsFunction
}
