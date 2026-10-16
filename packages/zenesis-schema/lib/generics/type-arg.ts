import { TypeOf, z } from "zod"
import { ZodKindedAny as ZodTypeAny, ZsTypeDef } from "../core/types"
import { ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"
import { ZsTypeVar } from "./type-var"

export interface ZsTypeArgDef<Name extends string, Extends extends ZodTypeAny>
    extends ZsTypeDef {
    readonly type: ZsTypeKind.ZsTypeArg
    readonly declaration: ZsTypeVar<Name, Extends>
}
export class ZsTypeArg<
    Name extends string = string,
    Extends extends ZodTypeAny = ZodTypeAny
> extends ZsMonoType<TypeOf<Extends>, ZsTypeArgDef<Name, Extends>> {
    readonly declaration = this._def.declaration
    readonly actsLike = z.any()
    readonly name = this._def.declaration.name
    static create<Name extends string, Extends extends ZodTypeAny>(
        typeVar: ZsTypeVar<Name, Extends>
    ) {
        return new ZsTypeArg({
            type: ZsTypeKind.ZsTypeArg,
            declaration: typeVar
        })
    }
}
export type ZsTypeArgs = [ZsTypeArg, ...ZsTypeArg[]]
