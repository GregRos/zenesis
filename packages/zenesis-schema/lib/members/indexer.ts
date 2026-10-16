import { ZodOptional } from "zod"
import { ZodKindedAny as ZodTypeAny } from "../core/types"
import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { ZsMonoLike } from "../core/mono-type"

export interface ZsIndexerDef<
    Key extends ZsMonoLike<PropertyKey> | ZodOptional<ZsMonoLike<PropertyKey>>,
    Value extends ZodTypeAny,
    Optional extends boolean
> {
    memberName: ZsMemberKind.ZsIndexer
    keyType: Key
    valueType: Value
}

export type ZsIndexerKeyType =
    | ZsMonoLike<PropertyKey>
    | ZodOptional<ZsMonoLike<PropertyKey>>
export class ZsIndexer<
    Key extends ZsIndexerKeyType = ZsIndexerKeyType,
    Value extends ZodTypeAny = ZodTypeAny,
    Optional extends boolean = false
> extends ZsStructural<ZsIndexerDef<Key, Value, Optional>> {
    static create<Key extends ZsIndexerKeyType, Value extends ZodTypeAny>(
        keyType: Key,
        valueType: Value
    ) {
        return new ZsIndexer({
            memberName: ZsMemberKind.ZsIndexer,
            keyType,
            valueType
        })
    }
}
