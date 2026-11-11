import { ZodOptional, type output, type ZodType } from "zod"
import { ZsMemberKind } from "../core/member-kind.js"
import { ZsMemberNode, ZsStructural } from "../core/misc-node.js"
import { ZsMonoLike } from "../core/mono-type.js"
import { ZsMemberDef } from "./common.js"

export interface ZsIndexerDef<
    Key extends ZsMonoLike<PropertyKey> | ZodOptional<ZsMonoLike<PropertyKey>>,
    Value extends ZsMonoLike,
    Optional extends boolean
> extends ZsMemberDef {
    type: ZsMemberKind.Indexer
    keyType: Key
    valueType: Value
    optional: Optional
}

export type ZsIndexerKeyType =
    | ZsMonoLike<PropertyKey>
    | ZodOptional<ZsMonoLike<PropertyKey>>
/**
 * An indexer declaration.
 */
export class ZsIndexer<
    Key extends ZsIndexerKeyType = ZsIndexerKeyType,
    Value extends ZsMonoLike = ZsMonoLike,
    Optional extends boolean = false
> extends ZsMemberNode<
    {
        [K in output<Key>]: output<Value>
    },
    ZsIndexerDef<Key, Value, Optional>
> {
    optional<NewOptional extends boolean>(value: NewOptional) {
        return new ZsIndexer<Key, Value, NewOptional>({
            ...this.def,
            optional: value
        })
    }
    static create<Key extends ZsIndexerKeyType, Value extends ZsMonoLike>(
        keyType: Key,
        valueType: Value
    ) {
        return new ZsIndexer<Key, Value, false>({
            type: ZsMemberKind.Indexer,
            keyType,
            valueType,
            optional: false
        })
    }
}
