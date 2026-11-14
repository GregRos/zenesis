import { ZodOptional, type output, type ZodType } from "zod"
import { ZsMemberKind } from "../core/member-kind.js"
import { ZsMemberNode, ZsStructural } from "../core/misc-node.js"
import { ZsMonoLike } from "../core/mono-type.js"
import { ZsMemberDef } from "./common.js"

export interface ZsIndexerDef<
    Key extends ZsMonoLike<PropertyKey>,
    Value extends ZsMonoLike
> extends ZsMemberDef {
    type: ZsMemberKind.Indexer
    keyType: Key
    valueType: Value
}

export type ZsIndexerKeyType = ZsMonoLike<PropertyKey>

/**
 * An indexer declaration.
 */
export class ZsIndexer<
    Key extends ZsIndexerKeyType = ZsIndexerKeyType,
    Value extends ZsMonoLike = ZsMonoLike
> extends ZsMemberNode<
    {
        [K in output<Key>]: output<Value>
    },
    ZsIndexerDef<Key, Value>
> {
    static create<Key extends ZsIndexerKeyType, Value extends ZsMonoLike>(
        keyType: Key,
        valueType: Value
    ) {
        return new ZsIndexer<Key, Value>({
            type: ZsMemberKind.Indexer,
            keyType,
            valueType
        })
    }
}
