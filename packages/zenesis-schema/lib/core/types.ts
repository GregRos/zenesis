import { z } from "zod"
import { ZsClassBody } from "../declarations/classlike/class-body"

export interface ZsTypeDef extends Omit<z.core.$ZodTypeDef, "type"> {
    type: string
}

export type AnyZodTuple = z.ZodTuple<any, any>
export type ZodTupleItems = [ZodKindedAny, ...ZodKindedAny[]]
export type EnumLike = Record<string, string | number>

export type ZodKindedTypeDef<Kind extends string = string> = {
    type: Kind
}

export type KindedAny<Kind extends string = string> = {
    _def: ZodKindedTypeDef<Kind>
}

// Zod's internals close the kind union to native schemas; widen only that boundary.
export interface ZodKindedAny<
    Kind extends string = string,
    Output = any,
    Input = Output
> extends z.ZodType<
        Output,
        Input,
        z.core.$ZodTypeInternals<Output, Input> & { def: any }
    > {
    readonly _def: ZodKindedTypeDef<Kind>
    readonly def: ZodKindedTypeDef<Kind>
    readonly type: Kind
}

export type ZodDefOf<ZSchema extends KindedAny> = ZSchema["_def"]
export type ZodKindOf<ZSchema extends KindedAny> = ZSchema["_def"]["type"]

export function getTypeKind<Schema extends KindedAny>(
    schema: Schema
): ZodKindOf<Schema> {
    return schema._def.type
}

export type ZsShapedRef<Shape extends ZsShape = ZsShape> = ZodKindedAny & {
    readonly shape: Shape
    readonly body: ZsClassBody
}
export type ZsShape = Record<string, ZodKindedAny>
