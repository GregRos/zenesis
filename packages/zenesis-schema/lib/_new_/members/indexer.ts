import type { z } from "zod"
import { ZsMemberKind } from "../../core/member-kind.js"
import type { ZsMonoLike } from "../../core/mono-type.js"
import { ZsStructMember } from "../core/struct.js"

export interface ZsIndexerDef<
    Key extends ZsMonoLike<PropertyKey>,
    Value extends ZsMonoLike
> {
    readonly zsType: ZsMemberKind.Indexer
    readonly keyType: Key
    readonly valueType: Value
}

export class ZsIndexer<
    Key extends ZsMonoLike<PropertyKey> = ZsMonoLike<PropertyKey>,
    Value extends ZsMonoLike = ZsMonoLike
> extends ZsStructMember<
    { [Name in z.output<Key>]: z.output<Value> },
    ZsIndexerDef<Key, Value>,
    false
> {
    static create<
        Key extends ZsMonoLike<PropertyKey>,
        Value extends ZsMonoLike
    >(keyType: Key, valueType: Value) {
        return new ZsIndexer({
            zsType: ZsMemberKind.Indexer,
            keyType,
            valueType
        })
    }
}
