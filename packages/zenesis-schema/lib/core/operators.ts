import { z, type ZodType } from "zod"
import { ZsShape } from "./types"
import type { ZsMonoLike, ZsMonoType } from "./mono-type"

export type SchemaSubtypeOf<Sub extends ZsMonoLike> = ZodType<any, Sub, any>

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
