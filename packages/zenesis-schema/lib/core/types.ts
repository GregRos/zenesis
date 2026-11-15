import { z, type ZodType } from "zod"
import {
    ZsMemberBody,
    type Ref_ZsClassBody
} from "../declarations/classlike/class-body.js"
import type { ZsFunctionLike } from "../utils/unions.js"
import type { ZOrderedIntersection } from "../utils/type-manipulation.js"
import type { ZsMonoLike } from "./mono-type.js"
import type { ZsTypeKind } from "./type-kind.js"

export interface ZsDef {
    zsType: string
}

export interface ZsDeclarationDef extends ZsDef {
    readonly id: number
}

export interface ZsExportableDef extends ZsDeclarationDef {
    exported?: boolean
}

export type $ZsTypeDef<Def extends ZsDef = ZsDef> = Def &
    z.core.$ZodTypeDef & {
        type: "custom"
    }

export type $ZsDeclarableTypeDef = $ZsTypeDef<ZsDeclarationDef>

export type $ZsExportableTypeDef = $ZsTypeDef<ZsExportableDef>

export type AnyZodTuple = z.ZodTuple<any, ZsMonoLike | null>
export type ZodTupleItems = [ZsMonoLike, ...ZsMonoLike[]]
export type EnumLike = Record<string, string | number>

export type $ZsTypeOf<ZSchema extends { def: object }> = ZSchema extends {
    def: { zsType: infer Kind extends string }
}
    ? Kind
    : ZSchema extends { def: { type: infer Kind extends string } }
      ? Kind
      : never

export function getZsType<
    Schema extends { def: { zsType: string } | { type: string } }
>(schema: Schema): $ZsTypeOf<Schema> {
    const def: { zsType?: string; type?: string } = schema.def
    const kind = def.zsType ?? def.type
    if (kind === undefined) {
        throw new Error("Definition has no type discriminator")
    }
    return kind as $ZsTypeOf<Schema>
}

export type ZsShapedRef<Shape extends ZsShape = ZsShape> = ZsMonoLike & {
    readonly shape: Shape
    readonly body: Ref_ZsClassBody<Shape>
}

export type ZsShape = Record<string, ZsMonoLike>
export type ZsOverloads = ZsFunctionLike[]

export type $OverloadSignature<ZOverloads extends ZsOverloads> =
    ZOrderedIntersection<ZOverloads>
