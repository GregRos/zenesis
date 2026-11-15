import { output, z } from "zod"
import { declarationIds } from "../core/id-provider.js"
import { $ZsDeclarableTypeDef, type $ZsTypeDef } from "../core/types.js"
import { ZsMonoType, type ZsMonoLike } from "../core/mono-type.js"
import { ZsTypeKind } from "../core/type-kind.js"
import { ZsTypeVar } from "./type-var.js"

export interface ZsTypeArgDef<Name extends string, Extends extends ZsMonoLike>
    extends $ZsDeclarableTypeDef {
    readonly id: number
    readonly zsType: ZsTypeKind.ZsTypeArg
    readonly var: ZsTypeVar<Name, Extends>
}
export class ZsTypeArg<
    Name extends string = string,
    Extends extends ZsMonoLike = ZsMonoLike
> extends ZsMonoType<output<Extends>, ZsTypeArgDef<Name, Extends>> {
    readonly declaration = this.def.var
    get actsLike() {
        return this.def.var.def.extends ?? z.any()
    }
    readonly name = this.def.var.name
    static create<Name extends string, Extends extends ZsMonoLike>(
        typeVar: ZsTypeVar<Name, Extends>
    ) {
        return new ZsTypeArg({
            zsType: ZsTypeKind.ZsTypeArg,
            var: typeVar,
            get id() {
                return this.var.id
            }
        })
    }
}
export type ZsTypeArgs = [ZsTypeArg, ...ZsTypeArg[]]
