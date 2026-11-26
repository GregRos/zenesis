import { __VALIDATES_LIKE__ } from "../../symbols.js"
import { z, type output } from "zod"
import { ZsDeclKind } from "../../declarations/kinds.js"
import { ZsMonoType } from "../bases/schema/mono-type.js"
import type { $ZsTypeDef } from "../bases/schema/zod-type.js"
import type { $ZsMonoLike } from "../constraints.js"
import { declarationIds } from "../id-provider.js"
import type { ZsTypeVar } from "./type-var.js"

export interface ZsTypeArgDef<Name extends string, Extends extends $ZsMonoLike> extends $ZsTypeDef {
    readonly id: number
    readonly zsType: ZsDeclKind.TypeArg
    readonly var: ZsTypeVar<Name, Extends>
}
export class ZsTypeArg<
    Name extends string = string,
    Extends extends $ZsMonoLike = $ZsMonoLike
> extends ZsMonoType<output<Extends>, ZsTypeArgDef<Name, Extends>> {
    readonly declaration = this.def.var
    protected [__VALIDATES_LIKE__]() {
        return this.def.var.def.extends ?? z.any()
    }
    readonly name = this.def.var.name
    static create<Name extends string, Extends extends $ZsMonoLike>(
        typeVar: ZsTypeVar<Name, Extends>
    ) {
        return new ZsTypeArg({
            id: declarationIds.next(),
            zsType: ZsDeclKind.TypeArg,
            var: typeVar
        })
    }
}
export type ZsTypeArgs = [ZsTypeArg, ...ZsTypeArg[]]
