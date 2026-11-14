import { AnyTypeKind, AnyZodTuple, ZsFunction } from "@zenesis/schema"
import { core, ZodType } from "zod"

export function zodToZsFunction(
    zodFunction: core.$ZodFunctionDef<AnyZodTuple, ZodType>
): ZsFunction {
    return new ZsFunction({
        zsType: AnyTypeKind.ZsFunction,
        args: zodFunction.input,
        returns: zodFunction.output
    })
}
