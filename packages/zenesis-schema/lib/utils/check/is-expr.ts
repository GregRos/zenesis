import { ZodFunction } from "zod"
import type { $Has_GenericSignature } from "../../core/constraints.js"
import { ZsFunction } from "../../expressions/function.js"
import { ZsGenericFunction } from "../../expressions/generic-function.js"
import { isInstantiation, type ZsInstantiation } from "../../expressions/instantiation.js"
import { ZsMappedKeyRef } from "../../expressions/map-arg.js"
import { ZsThis } from "../../expressions/this.js"
import { isAny, isInstanceOf } from "./helpers.js"

export const isZodFunction = isInstanceOf(ZodFunction)

export const isZsFunction = isInstanceOf(ZsFunction)

export const isZsGenericFunction = isInstanceOf(ZsGenericFunction)

export const isZsMappedKeyRef = isInstanceOf(ZsMappedKeyRef)

export const isZsThis = isInstanceOf(ZsThis)

export function isZsInstantiationOf<X extends $Has_GenericSignature>(
    predicate: (what: any) => what is X
) {
    return (obj: any): obj is ZsInstantiation<X> =>
        isInstantiation(obj) && predicate(obj.def.generic)
}

/** A non-generic function expression, represented using a `zod` or `zenesis` function node. */
export type ZsOrZodFunction = ZsFunction | ZodFunction<any, any>

export const isZsOrZodFunction = isAny(isZsFunction, isZodFunction)<ZsOrZodFunction>

/** A `zod` or `zenesis` function node, or a `zenesis` generic function node. */
export type ZsOrZodFunctionLike = ZsOrZodFunction | ZsGenericFunction

export const isZsFunctionLike = isAny(isZsOrZodFunction, isZsGenericFunction)<ZsOrZodFunctionLike>
