import type { ZsMonoLike } from "../../../core/mono-type.js"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import { ZsBuilder } from "../../core/bases/builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { ZsTypeAlias } from "./type-alias.js"

export type TypeAliasProducer<Type extends ZsMonoLike> = (
    self: ZsTypeAlias
) => Type

export interface ZsTypeAliasAttrs<Type extends ZsMonoLike = ZsMonoLike> {
    definition: TypeAliasProducer<Type>
}

export class ZsTypeAliasBuilder<Type extends ZsMonoLike> extends ZsBuilder<
    ZsTypeAliasAttrs<Type>
> {
    describe(description: string) {
        return this._withExtras({ description })
    }
    Declare<Name extends string>(
        name: Name,
        owner?: ZsOwner
    ): ZsTypeAlias<Name, Type> {
        return new ZsTypeAlias<Name, Type>({
            name,
            ...this._attrs,
            ...this._extras,
            zsType: ZsDeclKind.TypeAlias,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
