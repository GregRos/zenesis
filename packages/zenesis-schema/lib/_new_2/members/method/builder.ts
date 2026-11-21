import { ZsMemberKind } from "../../../core/member-kind.js"
import type { Access } from "../../../members/common.js"
import type { ZsOverloads } from "../shared.js"
import { ZsBuilder } from "../../core/bases/builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { fromOptionalBoolean, type Optionality } from "../shared.js"
import { ZsMethod } from "./method.js"

export interface ZsMethodAttrs<
    Overloads extends ZsOverloads = ZsOverloads,
    Optional extends Optionality = Optionality
> {
    optional: Optional
    access: Access
    overloads: Overloads
}

export class ZsMethodBuilder<
    Overloads extends ZsOverloads,
    Optional extends Optionality
> extends ZsBuilder<ZsMethodAttrs<Overloads, Optional>> {
    private _withAttrs<
        Overloads extends ZsOverloads,
        Optional extends Optionality
    >(attrs: ZsMethodAttrs<Overloads, Optional>) {
        return new ZsMethodBuilder<Overloads, Optional>(attrs, this._extras)
    }
    optional<NewOptional extends boolean = true>(optional?: NewOptional) {
        return this._withAttrs({
            ...this._attrs,
            optional: fromOptionalBoolean(optional)
        })
    }
    describe(description: string) {
        return this._withExtras({ description })
    }
    access<AccessType extends Access>(access: AccessType) {
        return this._withAttrs({
            ...this._attrs,
            access: access
        })
    }
    overloads<const MoreOverloads extends ZsOverloads>(
        moreOverloads: MoreOverloads
    ) {
        return this._withAttrs({
            ...this._attrs,
            overloads: [...this._attrs.overloads, ...moreOverloads] as const
        })
    }
    Declare<Name extends string>(
        name: Name,
        owner?: ZsOwner
    ): ZsMethod<Name, Overloads, Optional> {
        return new ZsMethod<Name, Overloads, Optional>({
            zsType: ZsMemberKind.Method,
            ...this._attrs,
            ...this._extras,
            name: name,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
