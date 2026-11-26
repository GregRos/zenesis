import { zenesisError } from "../../errors/errors.js"
import type { ZsOwner } from "../../owners/owner.js"
import { OriginContextTracker } from "../../owners/owner-tracker.js"

export interface ZsBaseExtras {
    description?: string
    owner?: ZsOwner
}

export abstract class ZsBuilder<Attrs, Extras = ZsBaseExtras> {
    protected _extras: Partial<Extras & ZsBaseExtras>
    constructor(
        protected _attrs: Attrs,
        _extras?: Extras & ZsBaseExtras
    ) {
        this._extras = _extras ?? {}
    }

    protected _requireDefaultOwner<Owner extends ZsOwner = ZsOwner>(
        explicitOwner?: Owner
    ): Owner {
        return (
            explicitOwner ??
            this._extras.owner ??
            OriginContextTracker.current ??
            zenesisError({
                code: "declaration/missing-owner",
                message: "No owner context available."
            })
        ) as Owner
    }

    protected _withExtras(extras: { description?: string }): this {
        return new (this.constructor as any)(this._attrs, {
            ...this._extras,
            ...extras
        })
    }
}
