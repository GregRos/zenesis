import { ZsMemberKind } from "../../../core/member-kind.js"
import type { ZsMonoLike } from "../../../core/mono-type.js"
import type { $SchemaSubtypeOf } from "../../../core/operators.js"
import { ZsBuilder } from "../../bases/builder.js"
import type { ZsOwner } from "../../owners/owner.js"
import { fromReadonlyBoolean, type Mutability } from "../shared.js"
import { ZsIndexer } from "./indexer.js"

export type $PropertyKey = $SchemaSubtypeOf<ZsMonoLike<PropertyKey>>

export interface ZsIndexerAttrs<
    Key extends $PropertyKey = $PropertyKey,
    Value extends ZsMonoLike = ZsMonoLike,
    Readonly extends Mutability = Mutability
> {
    key: Key
    value: Value
    readonly: Readonly
}

export class ZsIndexerBuilder<
    Key extends $PropertyKey,
    Value extends ZsMonoLike,
    Readonly extends Mutability
> extends ZsBuilder<ZsIndexerAttrs<Key, Value, Readonly>> {
    private _withAttrs<
        Key extends $PropertyKey,
        Value extends ZsMonoLike,
        Readonly extends Mutability
    >(attrs: ZsIndexerAttrs<Key, Value, Readonly>) {
        return new ZsIndexerBuilder(attrs, this._extras)
    }
    static create<Key extends $PropertyKey, Value extends ZsMonoLike>(
        key: Key,
        value: Value
    ) {
        return new ZsIndexerBuilder<Key, Value, "mutable">(
            { key, value, readonly: "mutable" },
            {}
        )
    }
    key<NewKey extends $PropertyKey>(key: NewKey) {
        return this._withAttrs({ ...this._attrs, key })
    }
    value<NewValue extends ZsMonoLike>(value: NewValue) {
        return this._withAttrs({ ...this._attrs, value })
    }
    readonly<NewReadonly extends boolean = true>(readonly?: NewReadonly) {
        return this._withAttrs({
            ...this._attrs,
            readonly: fromReadonlyBoolean(readonly)
        })
    }
    describe(description: string) {
        return this._withExtras({ description })
    }
    Declare(owner?: ZsOwner): ZsIndexer<Key, Value, Readonly> {
        return new ZsIndexer<Key, Value, Readonly>({
            ...this._attrs,
            ...this._extras,
            zsType: ZsMemberKind.Indexer,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
