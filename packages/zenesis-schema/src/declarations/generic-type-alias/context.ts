import { getTypeArgObject, type $TypeVarRefsByName } from "../../core/generics/type-arg.js"
import type { ZsTypeVars } from "../../core/generics/type-var.js"
import type { ZsGenericTypeAlias } from "./generic-type-alias.js"

export class GenericTypeAliasContext<Vars extends ZsTypeVars = ZsTypeVars> {
    constructor(readonly self: ZsGenericTypeAlias) {}

    get vars(): $TypeVarRefsByName<Vars> {
        return getTypeArgObject(this.self.vars as Vars)
    }
}
