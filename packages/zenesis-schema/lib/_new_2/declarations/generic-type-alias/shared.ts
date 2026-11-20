import type { ZsMonoLike } from "../../../core/mono-type.js"
import type { ZsTypeVars } from "../../../generics/type-var.js"
import type { TypeVarRefsByName } from "../../../generics/ref-objects.js"
import type { ZsGenericTypeAlias } from "./generic-type-alias.js"

export type GenericTypeProducer<
    Type extends ZsMonoLike,
    Vars extends ZsTypeVars
> = (self: ZsGenericTypeAlias, vars: TypeVarRefsByName<Vars>) => Type

export interface ZsGenericTypeAliasAttrs<
    Type extends ZsMonoLike = ZsMonoLike,
    Vars extends ZsTypeVars = ZsTypeVars
> {
    definition: GenericTypeProducer<Type, Vars>
    vars: Vars
}
