import { $ZodTuple, ZsFunction, ZsTypeKind } from "@zenesis/schema"
import { core, ZodType } from "zod"

export function zodToZsFunction(zodFunction: core.$ZodFunctionDef<$ZodTuple, ZodType>): ZsFunction {
    return new ZsFunction({
        zsType: ZsTypeKind.ZsFunction,
        args: zodFunction.input,
        returns: zodFunction.output
    })
}
