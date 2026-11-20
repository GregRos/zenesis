import { ZsMemberKind } from "../../../core/member-kind.js"
import type { ZsOverloads } from "../../../core/types.js"
import { ZsBuilder } from "../../bases/builder.js"
import type { ZsOwner } from "../../owners/owner.js"
import { ZsConstruct } from "./construct.js"

export interface ZsConstructAttrs<Overloads extends ZsOverloads = ZsOverloads> {
    overloads: Overloads
}

export class ZsConstructBuilder<
    Overloads extends ZsOverloads
> extends ZsBuilder<ZsConstructAttrs<Overloads>> {
    private _withAttrs<Overloads extends ZsOverloads>(
        attrs: ZsConstructAttrs<Overloads>
    ) {
        return new ZsConstructBuilder<Overloads>(attrs, this._extras)
    }
    static create<const Overloads extends ZsOverloads>(overloads: Overloads) {
        return new ZsConstructBuilder<Overloads>({ overloads }, {})
    }
    add<const MoreOverloads extends ZsOverloads>(moreOverloads: MoreOverloads) {
        return this._withAttrs({
            overloads: [...this._attrs.overloads, ...moreOverloads] as const
        })
    }
    describe(description: string) {
        return this._withExtras({ description })
    }
    Declare(owner?: ZsOwner): ZsConstruct<Overloads> {
        return new ZsConstruct<Overloads>({
            ...this._attrs,
            ...this._extras,
            zsType: ZsMemberKind.ConstructSignature,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
