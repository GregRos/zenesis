import { ZsMemberKind } from "../../../core/member-kind.js"
import type { ZsOverloads } from "../../../core/types.js"
import { ZsBuilder } from "../../bases/builder.js"
import type { ZsOwner } from "../../owners/owner.js"
import { ZsCall } from "./call.js"

export interface ZsCallAttrs<Overloads extends ZsOverloads = ZsOverloads> {
    overloads: Overloads
}

export class ZsCallBuilder<
    Overloads extends ZsOverloads
> extends ZsBuilder<ZsCallAttrs<Overloads>> {
    private _withAttrs<Overloads extends ZsOverloads>(
        attrs: ZsCallAttrs<Overloads>
    ) {
        return new ZsCallBuilder<Overloads>(attrs, this._extras)
    }
    static create<const Overloads extends ZsOverloads>(overloads: Overloads) {
        return new ZsCallBuilder<Overloads>({ overloads }, {})
    }
    add<const MoreOverloads extends ZsOverloads>(moreOverloads: MoreOverloads) {
        return this._withAttrs({
            overloads: [...this._attrs.overloads, ...moreOverloads] as const
        })
    }
    describe(description: string) {
        return this._withExtras({ description })
    }
    Declare(owner?: ZsOwner): ZsCall<Overloads> {
        return new ZsCall<Overloads>({
            ...this._attrs,
            ...this._extras,
            zsType: ZsMemberKind.CallSignature,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
