import { __VALIDATES_LIKE__ } from "../../symbols.js"
import { z, type output } from "zod"
import { ZsDeclKind } from "../../declarations/kinds.js"
import { ZsOwnedMonoType } from "../bases/schema/mono-type.js"
import type { $ZsTypeDef } from "../bases/schema/zod-type.js"
import type { ZsOwnedStructDef } from "../bases/struct/struct.js"
import type { $ZsMonoLike } from "../bases/constraints.js"
import { declarationIds } from "../id-provider.js"
import { REGISTER, type ZsOwner } from "../owners/owner.js"
import type { ZsTypeVar, ZsTypeVars } from "./type-var.js"

export interface ZsTypeArgDef<Name extends string, Extends extends $ZsMonoLike>
    extends ZsOwnedStructDef,
        $ZsTypeDef {
    readonly zsType: ZsDeclKind.TypeArg
    readonly var: ZsTypeVar<Name, Extends>
}

/** Type args don't belong to any declaration body; this owner just hands out their IDs. */
const typeArgOwner: ZsOwner = {
    [REGISTER]: () => `${ZsDeclKind.TypeArg}_${declarationIds.next()}`
}

export class ZsTypeArg<
    Name extends string = string,
    Extends extends $ZsMonoLike = $ZsMonoLike
> extends ZsOwnedMonoType<output<Extends>, ZsTypeArgDef<Name, Extends>> {
    readonly declaration = this.def.var
    protected [__VALIDATES_LIKE__]() {
        return this.def.var.def.extends ?? z.any()
    }
    readonly name = this.def.var.name
    static create<Name extends string, Extends extends $ZsMonoLike>(
        typeVar: ZsTypeVar<Name, Extends>
    ) {
        return new ZsTypeArg({
            zsType: ZsDeclKind.TypeArg,
            owner: typeArgOwner,
            var: typeVar
        })
    }
}
export type ZsTypeArgs = [ZsTypeArg, ...ZsTypeArg[]]

export function getTypeArgObject<Vars extends ZsTypeVars>(vars: Vars): $TypeVarRefsByName<Vars> {
    return Object.fromEntries(vars.map(v => [v.name, v.arg])) as any
}

export type $TypeVarRefsByName<Vars extends ZsTypeVars> = {
    [Var in Vars[number] as Var["name"]]: Var["arg"]
}
