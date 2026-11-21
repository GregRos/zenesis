import type { Ref_ZsClassBody } from "../declarations/classlike/class-body.js"
import type { ZsMonoLike } from "../_new_2/core/constraints.js"
import type { ZsDef } from "../_new_2/core/bases/struct.js"
import type { $ZsTypeDef } from "../_new_2/core/bases/zod-type.js"

export type { ZsDef } from "../_new_2/core/bases/struct.js"
export type { $ZsTypeDef } from "../_new_2/core/bases/zod-type.js"
export type { AnyZodTuple } from "../_new_2/core/constraints.js"
export type { EnumLike, $OverloadSignature } from "../_new_2/members/shared.js"
export type ZsOverloads = (
    | import("../expressions/function.js").ZsFunction
    | import("../expressions/generic-function.js").ZsGenericFunction
)[]

export interface ZsDeclarationDef extends ZsDef {
    readonly id: number
}

export interface ZsExportableDef extends ZsDeclarationDef {
    exported?: boolean
}

export type $ZsDeclarableTypeDef = $ZsTypeDef<ZsDeclarationDef>

export type $ZsExportableTypeDef = $ZsTypeDef<ZsExportableDef>

export type ZodTupleItems = [ZsMonoLike, ...ZsMonoLike[]]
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
