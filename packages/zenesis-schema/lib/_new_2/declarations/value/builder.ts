import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { ZsMonoLike } from "../../../core/mono-type.js"
import { ZsBuilder } from "../../core/bases/builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { ZsValue } from "./value.js"

export type ZsValueKind = "const" | "let" | "var" | "function"

export interface ZsValueAttrs<Type extends ZsMonoLike = ZsMonoLike> {
    annotation: Type
    style: ZsValueKind
}

export class ZsValueBuilder<Type extends ZsMonoLike> extends ZsBuilder<
    ZsValueAttrs<Type>
> {
    private _withAttrs(attrs: ZsValueAttrs<Type>) {
        return new ZsValueBuilder<Type>(attrs, this._extras)
    }
    style(style: ZsValueKind) {
        return this._withAttrs({ ...this._attrs, style })
    }
    describe(description: string) {
        return this._withExtras({ description })
    }
    Declare<Name extends string>(
        name: Name,
        owner?: ZsOwner
    ): ZsValue<Name, Type> {
        return new ZsValue<Name, Type>({
            name,
            ...this._attrs,
            ...this._extras,
            zsType: ZsDeclKind.Value,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
