import type { output } from "zod"
import { ZsMemberKind } from "../../../core/member-kind.js"
import type { ZsMonoLike } from "../../../core/mono-type.js"
import { ZsOwnedStruct } from "../../owners/owned-nodes.js"
import type { ZsOwnedStructDef } from "../../bases/struct.js"
import { __INTERNAL__, type Mutability } from "../shared.js"
import type { $PropertyKey, ZsIndexerAttrs } from "./builder.js"

export type _IndexerShape<
    Key extends $PropertyKey,
    Value extends ZsMonoLike,
    Readonly extends Mutability
> = Readonly extends "readonly"
    ? { readonly [K in output<Key>]: output<Value> }
    : { [K in output<Key>]: output<Value> }

export interface ZsIndexerDef<
    Key extends $PropertyKey = $PropertyKey,
    Value extends ZsMonoLike = ZsMonoLike,
    Readonly extends Mutability = Mutability
> extends ZsOwnedStructDef,
        ZsIndexerAttrs<Key, Value, Readonly> {
    zsType: ZsMemberKind.Indexer
}

export class ZsIndexer<
    Key extends $PropertyKey = $PropertyKey,
    Value extends ZsMonoLike = ZsMonoLike,
    Readonly extends Mutability = Mutability
> extends ZsOwnedStruct<ZsIndexerDef<Key, Value, Readonly>> {
    declare [__INTERNAL__]: {
        memberShape: _IndexerShape<Key, Value, Readonly>
    }
}
