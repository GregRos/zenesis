import { z, type ZodType } from "zod"
import {
    ZsClassBody,
    type Ref_ZsClassBody
} from "../declarations/classlike/class-body.js"
import type { ZsFunctionLike } from "../utils/unions.js"
import type { ZOrderedIntersection } from "../utils/type-manipulation.js"
import type { ZsMonoLike } from "./mono-type.js"
import type { ZsMemberDef } from "../members/common.js"

export interface ZsTypeDef extends Omit<z.core.$ZodTypeDef, "type"> {
    type: string
}

export interface ZsDeclarableTypeDef extends ZsTypeDef {
    readonly id: number
}

export interface ZsExportableTypeDef extends ZsDeclarableTypeDef {
    exported?: boolean
}

export type AnyZodTuple = z.ZodTuple<any, ZsMonoLike | null>
export type ZodTupleItems = [ZsMonoLike, ...ZsMonoLike[]]
export type EnumLike = Record<string, string | number>

export type Ref_SchemaDefKind<Kind extends string = string> = {
    type: Kind
}

export type Ref_SchemaKind<Kind extends string = string> = {
    def: Ref_SchemaDefKind<Kind>
}
export type Ref_DeclKind<Kind extends string = string> = {
    def: ZsMemberDef
}

export type Ref_SchemaDefOf<Def extends Ref_SchemaDefKind = Ref_SchemaDefKind> =
    {
        readonly def: Def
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

export type getDefOf<ZSchema extends Ref_SchemaKind> = ZSchema["def"]
export type getSchemaKindOf<ZSchema extends Ref_SchemaKind> =
    ZSchema["def"]["type"]
export type getReferenceStyle<ZRef> = ZRef extends { def: { via: infer Via } }
    ? Via
    : never
export function getTypeKind<Schema extends Ref_SchemaKind>(
    schema: Schema
): getSchemaKindOf<Schema> {
    return schema.def.type
}

export function getReferenceStyleOf<ZRef>(ref: ZRef): getReferenceStyle<ZRef> {
    return (ref as any).def.via
}

export type ZsShapedRef<Shape extends ZsShape = ZsShape> = SchemaOf & {
    readonly shape: Shape
    readonly body: Ref_ZsClassBody<Shape>
}

export type ZsShape = Record<string, SchemaOf>
export type ZsOverloads = ZsFunctionLike[]

export type getOverloadSignature<ZOverloads extends ZsOverloads> =
    ZOrderedIntersection<ZOverloads>
