import { ZsMemberKind } from "../kinds.js"
import type { Access } from "../shared.js"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsBuilder } from "../../core/bases/struct/builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import {
    fromOptionalBoolean,
    fromReadonlyBoolean,
    type Mutability,
    type Optionality
} from "../shared.js"
import { ZsProperty } from "./property.js"

export interface ZsPropertyAttrs<
    Type extends $ZsMonoLike = $ZsMonoLike,
    Readonly extends Mutability = Mutability,
    Optional extends Optionality = Optionality
> {
    type: Type
    readonly: Readonly
    optional: Optional
    access: Access
}

export class ZsPropertyBuilder<
    Type extends $ZsMonoLike,
    Readonly extends Mutability,
    Optional extends Optionality
> extends ZsBuilder<ZsPropertyAttrs<Type, Readonly, Optional>> {
    protected _withAttrs<
        Type extends $ZsMonoLike,
        Readonly extends Mutability,
        Optional extends Optionality
    >(attrs: ZsPropertyAttrs<Type, Readonly, Optional>) {
        return new ZsPropertyBuilder(attrs, this._extras)
    }

    optional<NewOptional extends boolean = true>(optional?: NewOptional) {
        return this._withAttrs({
            ...this._attrs,
            optional: fromOptionalBoolean(optional)
        })
    }
    access<NewAccess extends Access>(access: NewAccess) {
        return this._withAttrs({
            ...this._attrs,
            access: access
        })
    }
    readonly<NewReadonly extends boolean = true>(readonly?: NewReadonly) {
        return this._withAttrs({
            ...this._attrs,
            readonly: fromReadonlyBoolean(readonly)
        })
    }
    describe(description: string) {
        return this._withExtras({
            ...this._extras,
            description
        })
    }
    Declare<Name extends string>(
        name: Name,
        owner?: ZsOwner
    ): ZsProperty<Name, Type, Readonly, Optional> {
        return new ZsProperty<Name, Type, Readonly, Optional>({
            ...this._attrs,
            ...this._extras,
            zsType: ZsMemberKind.Property,
            owner: owner ?? this._requireDefaultOwner(),
            name: name
        })
    }
}
