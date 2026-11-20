import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { ZsMonoLike } from "../../../core/mono-type.js"
import type { ZsTypeVars } from "../../../generics/type-var.js"
import { ZsBuilder } from "../../base.js"
import type { ZsOwner } from "../../owner.js"
import { ZsGenericTypeAlias } from "./generic-type-alias.js"
import type { ZsGenericTypeAliasAttrs } from "./shared.js"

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
