import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { ZsMonoLike } from "../../core/constraints.js"
import type { TypeVarRefsByName } from "../../core/generics/type-var-utils.js"
import type { ZsTypeVars } from "../../core/generics/type-var.js"
import { ZsBuilder } from "../../core/bases/builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { ZsGenericTypeAlias } from "./generic-type-alias.js"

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

export class ZsGenericTypeAliasBuilder<
    Type extends ZsMonoLike,
    Vars extends ZsTypeVars
> extends ZsBuilder<ZsGenericTypeAliasAttrs<Type, Vars>> {
    describe(description: string) {
        return this._withExtras({ description })
    }
    Declare<Name extends string>(
        name: Name,
        owner?: ZsOwner
    ): ZsGenericTypeAlias<Name, Type, Vars> {
        return new ZsGenericTypeAlias<Name, Type, Vars>({
            name,
            ...this._attrs,
            ...this._extras,
            zsType: ZsDeclKind.GenericTypeAlias,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
