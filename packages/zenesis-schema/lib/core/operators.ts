import type { z } from "zod"
import type { ZsShape } from "./types.js"

export type { $SchemaSubtypeOf } from "../_new_2/core/constraints.js"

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
