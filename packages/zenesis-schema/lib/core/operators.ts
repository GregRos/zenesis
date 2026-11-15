import { z, type ZodType } from "zod"
import { ZsShape } from "./types.js"
import type { ZsMonoLike, ZsMonoType } from "./mono-type.js"

export type $SchemaSubtypeOf<Sub extends ZsMonoLike> = z.ZodType<
    any,
    z.output<Sub>
>

export type $CombineClassShapes<
    OwnShape extends ZsShape,
    InheritedShape extends ZsShape,
    RequiredShape extends ZsShape
> = InheritedShape & RequiredShape & OwnShape
export type $CombinedObjectType<
    OwnShape extends ZsShape = ZsShape,
    InheritedShape extends ZsShape = {},
    RequiredShape extends ZsShape = {}
> = z.output<
    z.ZodObject<$CombineClassShapes<OwnShape, InheritedShape, RequiredShape>>
>
