import { ZsMemberKind } from "../kinds.js"
import type { Access } from "../shared.js"
import type { $ZodTuple } from "../../core/bases/constraints.js"
import { ZsBuilder } from "../../core/bases/struct/builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { ZsConstructor } from "./constructor.js"

export interface ZsConstructorAttrs<Args extends $ZodTuple = $ZodTuple> {
    args: Args
    access: Access
}

export class ZsConstructorBuilder<Args extends $ZodTuple> extends ZsBuilder<
    ZsConstructorAttrs<Args>
> {
    private _withAttrs<Args extends $ZodTuple>(attrs: ZsConstructorAttrs<Args>) {
        return new ZsConstructorBuilder<Args>(attrs, this._extras)
    }
    access<NewAccess extends Access>(access: NewAccess) {
        return this._withAttrs({ ...this._attrs, access })
    }
    describe(description: string) {
        return this._withExtras({ description })
    }
    Declare(owner?: ZsOwner): ZsConstructor<Args> {
        return new ZsConstructor<Args>({
            ...this._attrs,
            ...this._extras,
            zsType: ZsMemberKind.Constructor,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
