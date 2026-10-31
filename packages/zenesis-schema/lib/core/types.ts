import { z } from "zod"
import { ZsClassBody } from "../declarations/classlike/class-body"

export interface ZsTypeDef extends Omit<z.core.$ZodTypeDef, "type"> {
    type: string
}

export type AnyZodTuple = z.ZodTuple<any, any>
export type ZodTupleItems = [SchemaOf, ...SchemaOf[]]
export type EnumLike = Record<string, string | number>

export type Ref_SchemaDefKind<Kind extends string = string> = {
    type: Kind
}

export type Ref_SchemaKind<Kind extends string = string> = {
    def: Ref_SchemaDefKind<Kind>
}

export type KindedAny<Kind extends string = string> = {
    def: Ref_SchemaDefKind<Kind>
}

// Zod's internals close the kind union to native schemas; widen only that boundary.
export interface SchemaOf<
    Kind extends string = string,
    Output = any,
    Input = Output
> extends z.ZodType<
        Output,
        Input,
        z.core.$ZodTypeInternals<Output, Input> & { def: any }
    > {
    readonly def: Ref_SchemaDefKind<Kind>
    readonly type: Kind
}

export type getDefOf<ZSchema extends KindedAny> = ZSchema["def"]
export type getSchemaKindOf<ZSchema extends KindedAny> = ZSchema["def"]["type"]

export function getTypeKind<Schema extends KindedAny>(
    schema: Schema
): getSchemaKindOf<Schema> {
    return schema.def.type
}

export type ZsShapedRef<Shape extends ZsShape = ZsShape> = SchemaOf & {
    readonly shape: Shape
    readonly body: ZsClassBody
}
export type ZsShape = Record<string, SchemaOf>
