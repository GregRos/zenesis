import { ZodOptional, type output, type ZodType } from "zod"
import { declarationIds } from "../core/id-provider.js"
import { ZsMemberKind } from "../_new_2/members/kinds.js"
import { ZsMemberNode, ZsStructural } from "../core/misc-node.js"
import { ZsMonoLike } from "../core/mono-type.js"
import { ZsMemberDef } from "./common.js"

export interface ZsIndexerDef<
    Key extends ZsMonoLike<PropertyKey>,
    Value extends ZsMonoLike
> extends ZsMemberDef {
    zsType: ZsMemberKind.Indexer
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
            zsType: ZsMemberKind.Indexer,
            keyType,
            valueType
        })
    }
}
