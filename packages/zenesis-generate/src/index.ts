import {
    ForallFunctionBuilder,
    ZsFunction,
    ZsIf,
    ZsKeyof,
    ZsLookup,
    ZsMapped,
    ZsWorld
} from "@zenesis/schema"
import { z } from "zod"
import { ZsAstExpr } from "./schemas/ast-expr.js"

export * from "@zenesis/schema"
export * from "./schemas/index.js"
export { TsEmitter, type TsEmitterOptions } from "./modules/ts-emitter.js"
export { TsSourceBuilder, type TsSourceBuilderOptions } from "./modules/ts-source-builder.js"
export { TsSourcePrinter } from "./modules/ts-source-printer.js"
export type { FileBlueprint } from "./modules/module.js"
export { zs }
function pick<T, K extends keyof T>(obj: T, ...keys: K[]): Pick<T, K> {
    const result: any = {}
    for (const key of keys) {
        result[key] = obj[key]
    }
    return result
}

const zs = {
    ...pick(
        z,
        "literal",
        "void",
        "tuple",
        "unknown",
        "string",
        "number",
        "boolean",
        "null",
        "undefined",
        "object",
        "array",
        "record",
        "map",
        "set",
        "function",
        "promise",
        "date",
        "bigint",
        "symbol"
    ),
    forall: ForallFunctionBuilder.create,
    lookup: ZsLookup.create,
    if: ZsIf.create,
    function: ZsFunction.create,
    fun: ZsFunction.create,
    keyof: ZsKeyof.create,
    map: ZsMapped.create,
    ast: ZsAstExpr.create,
    World: ZsWorld.create
}
