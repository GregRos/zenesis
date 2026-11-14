import { z, type ZodType } from "zod"
import {
    ZsMemberBody,
    type Ref_ZsClassBody
} from "../declarations/classlike/class-body.js"
import type { ZsFunctionLike } from "../utils/unions.js"
import type { ZOrderedIntersection } from "../utils/type-manipulation.js"
import type { ZsMonoLike } from "./mono-type.js"
import type { ZsMemberDef } from "../members/common.js"
import type { ZsTypeKind } from "./type-kind.js"

export interface ZsTypeDef extends z.core.$ZodTypeDef {
    type: "custom"
    zsType: ZsTypeKind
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

export type Ref_SchemaDefKind<Kind extends string = string> =
    Kind extends ZsTypeKind
        ? { type: "custom"; zsType: Kind }
        : { type: Kind; zsType?: ZsTypeKind }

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

export interface SchemaOf<
    Kind extends string = string,
    Output = any,
    Input = Output
> extends z.ZodType<
        Output,
        Input,
        z.core.$ZodTypeInternals<Output, Input> & {
            def: z.core.$ZodTypeDef & Ref_SchemaDefKind<Kind>
        }
    > {}

export type getDefOf<ZSchema extends { def: object }> = ZSchema["def"]
export type getSchemaKindOf<ZSchema extends { def: object }> = ZSchema extends {
    def: { zsType: infer Kind extends string }
}
    ? Kind
    : ZSchema extends { def: { type: infer Kind extends string } }
      ? Kind
      : never
export type getReferenceStyle<ZRef> = ZRef extends { def: { via: infer Via } }
    ? Via
    : never
export function getZsType<
    Schema extends { def: { zsType: string } | { type: string } }
>(schema: Schema): getSchemaKindOf<Schema> {
    const def: { zsType?: string; type?: string } = schema.def
    const kind = def.zsType ?? def.type
    if (kind === undefined) {
        throw new Error("Definition has no type discriminator")
    }
    return kind as getSchemaKindOf<Schema>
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
