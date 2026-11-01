import { ZodOptional, type ZodType } from "zod"
import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { ZsMonoLike } from "../core/mono-type"
import { ZsMemberDef } from "./common"

export interface ZsIndexerDef<
    Owner extends ZsStructural<any>,
    Key extends ZsMonoLike<PropertyKey> | ZodOptional<ZsMonoLike<PropertyKey>>,
    Value extends ZodType,
    Optional extends boolean
> extends ZsMemberDef {
    owner: Owner
    memberType: ZsMemberKind.Indexer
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
    Value extends ZodType = ZodType,
    Optional extends boolean = false,
    Owner extends ZsStructural<any> = ZsStructural<any>
> extends ZsStructural<ZsIndexerDef<Owner, Key, Value, Optional>> {
    static create<
        Key extends ZsIndexerKeyType,
        Value extends ZodType,
        Owner extends ZsStructural<any>
    >(owner: Owner, keyType: Key, valueType: Value) {
        return new ZsIndexer<Key, Value, false, Owner>({
            memberType: ZsMemberKind.Indexer,
            keyType,
            valueType,
            optional: false,
            owner: owner
        })
    }
}
