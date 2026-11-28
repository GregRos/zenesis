import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsDeclKind } from "../kinds.js"
import { ZsBuilder } from "../../core/bases/struct/builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { ZsTypeAlias } from "./type-alias.js"
import type { TypeAliasContext } from "./context.js"

export type TypeAliasProducer<Type extends $ZsMonoLike> = (context: TypeAliasContext) => Type

export interface ZsTypeAliasAttrs<Type extends $ZsMonoLike = $ZsMonoLike> {
    definition: TypeAliasProducer<Type>
}

export class ZsTypeAliasBuilder<Type extends $ZsMonoLike> extends ZsBuilder<
    ZsTypeAliasAttrs<Type>
> {
    describe(description: string) {
        return this._withExtras({ description })
    }
    Declare<Name extends string>(name: Name, owner?: ZsOwner): ZsTypeAlias<Name, Type> {
        return new ZsTypeAlias<Name, Type>({
            name,
            ...this._attrs,
            ...this._extras,
            zsType: ZsDeclKind.TypeAlias,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
