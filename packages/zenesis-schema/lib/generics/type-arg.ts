import { output, z } from "zod"
import { Ref_SchemaDefOf as ZodTypeAny, ZsTypeDef } from "../core/types"
import { ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"
import type { DeclarationOwners } from "../declarations/common"
import { ZsTypeVar } from "./type-var"

export interface ZsTypeArgDef<Name extends string, Extends extends ZodTypeAny>
    extends ZsTypeDef {
    readonly type: ZsTypeKind.ZsTypeArg
    readonly var: ZsTypeVar<any, Name, Extends>
}
export class ZsTypeArg<
    Name extends string = string,
    Extends extends ZodTypeAny = ZodTypeAny
> extends ZsMonoType<output<Extends>, ZsTypeArgDef<Name, Extends>> {
    readonly declaration = this.def.var
    readonly actsLike = z.any()
    readonly name = this.def.var.name
    static create<Name extends string, Extends extends ZodTypeAny>(
        typeVar: ZsTypeVar<any, Name, Extends>
    ) {
        return new ZsTypeArg({
            type: ZsTypeKind.ZsTypeArg,
            var: typeVar
        })
    }
}
export type ZsTypeArgs = [ZsTypeArg, ...ZsTypeArg[]]
