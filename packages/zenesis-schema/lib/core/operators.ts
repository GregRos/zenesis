import { z } from "zod"
import { ZodKindedAny as ZodTypeAny, ZsShape } from "./types"

export type SchemaSubtypeOf<Sub extends ZodTypeAny> = ZodTypeAny & {
    readonly _input: Sub["_input"]
}

export type combineClassShape<
    OwnShape extends ZsShape,
    InheritedShape extends ZsShape,
    RequiredShape extends ZsShape
> = InheritedShape & RequiredShape & OwnShape
export type getCombinedType<
    OwnShape extends ZsShape = ZsShape,
    InheritedShape extends ZsShape = ZsShape,
    RequiredShape extends ZsShape = ZsShape
> = z.output<
    z.ZodObject<combineClassShape<OwnShape, InheritedShape, RequiredShape>>
>
