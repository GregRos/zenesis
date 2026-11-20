import { ZsMemberKind } from "../../../core/member-kind.js"
import type { Access } from "../../../index.js"
import type { AnyZodTuple } from "../../../core/types.js"
import { ZsBuilder } from "../../bases/builder.js"
import type { ZsOwner } from "../../owners/owner.js"
import { ZsConstructor } from "./constructor.js"

export interface ZsConstructorAttrs<Args extends AnyZodTuple = AnyZodTuple> {
    args: Args
    access: Access
}

export class ZsConstructorBuilder<
    Args extends AnyZodTuple
> extends ZsBuilder<ZsConstructorAttrs<Args>> {
    private _withAttrs<Args extends AnyZodTuple>(
        attrs: ZsConstructorAttrs<Args>
    ) {
        return new ZsConstructorBuilder<Args>(attrs, this._extras)
    }
    static create<Args extends AnyZodTuple>(args: Args) {
        return new ZsConstructorBuilder<Args>({ args, access: "" }, {})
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
