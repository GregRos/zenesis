import { z, type ZodType } from "zod"
import { ZsShape, type SchemaOf } from "./types.js"
import type { ZsMonoLike, ZsMonoType } from "./mono-type.js"

export type SchemaSubtypeOf<Sub extends ZsMonoLike> = SchemaOf<
    string,
    any,
    z.output<Sub>
>

export type combineClassShape<
    OwnShape extends ZsShape,
    InheritedShape extends ZsShape,
    RequiredShape extends ZsShape
> = InheritedShape & RequiredShape & OwnShape
export type $CombinedObjectType<
    OwnShape extends ZsShape = ZsShape,
    InheritedShape extends ZsShape = {},
    RequiredShape extends ZsShape = {}
> = z.output<
    z.ZodObject<combineClassShape<OwnShape, InheritedShape, RequiredShape>>
>
