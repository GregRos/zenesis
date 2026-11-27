import type { __INTERNAL__ } from "../../core/symbols.js"
import type { output } from "zod"
import { ZsMemberKind } from "../kinds.js"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsOwnedStruct } from "../../core/bases/struct/struct.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct/struct.js"
import { type Mutability } from "../shared.js"
import { ZsIndexerBuilder, type $PropertyKey, type ZsIndexerAttrs } from "./builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"

export type _IndexerShape<
    Key extends $PropertyKey,
    Value extends $ZsMonoLike,
    Readonly extends Mutability
> = Readonly extends "readonly"
    ? { readonly [K in output<Key>]: output<Value> }
    : { [K in output<Key>]: output<Value> }

export interface ZsIndexerDef<
    Key extends $PropertyKey = $PropertyKey,
    Value extends $ZsMonoLike = $ZsMonoLike,
    Readonly extends Mutability = Mutability
> extends ZsOwnedStructDef,
        ZsIndexerAttrs<Key, Value, Readonly> {
    zsType: ZsMemberKind.Indexer
}

export class ZsIndexer<
    Key extends $PropertyKey = $PropertyKey,
    Value extends $ZsMonoLike = $ZsMonoLike,
    Readonly extends Mutability = Mutability
> extends ZsOwnedStruct<ZsIndexerDef<Key, Value, Readonly>> {
    declare [__INTERNAL__]: {
        memberShape: _IndexerShape<Key, Value, Readonly>
    }

    static create<Key extends $PropertyKey, Value extends $ZsMonoLike>(
        key: Key,
        value: Value,
        owner?: ZsOwner
    ) {
        return new ZsIndexerBuilder<Key, Value, "mutable">(
            { key, value, readonly: "mutable" },
            { owner }
        )
    }
}
