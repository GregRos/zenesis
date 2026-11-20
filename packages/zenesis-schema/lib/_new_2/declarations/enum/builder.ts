import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { EnumLike } from "../../../core/types.js"
import { ZsBuilder } from "../../bases/builder.js"
import type { ZsOwner } from "../../owners/owner.js"
import { ZsEnum } from "./enum.js"

export interface ZsEnumAttrs<Enum extends EnumLike = EnumLike> {
    definition: Enum
}

export class ZsEnumBuilder<Enum extends EnumLike> extends ZsBuilder<
    ZsEnumAttrs<Enum>
> {
    describe(description: string) {
        return this._withExtras({ description })
    }

    Declare<Name extends string>(name: Name, owner?: ZsOwner): ZsEnum<Name, Enum> {
        return new ZsEnum<Name, Enum>({
            name,
            ...this._attrs,
            ...this._extras,
            zsType: ZsDeclKind.Enum,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
