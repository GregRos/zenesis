import { output, z } from "zod"
import { SchemaOf, ZsTypeDef } from "../core/types.js"
import { ZsMonoLike, ZsMonoType } from "../core/mono-type.js"
import { ZsTypeKind } from "../core/type-kind.js"

export interface ZsLookupDef<
    ZTarget extends ZsMonoLike,
    TKey extends ZsMonoLike<keyof output<ZTarget>>
> extends ZsTypeDef {
    zsType: ZsTypeKind.ZsLookup
    target: ZTarget
    index: TKey
}

type getLookup<
    ZTarget extends ZsMonoLike,
    ZKey extends ZsMonoLike<keyof output<ZTarget>>
> = output<ZTarget>[output<ZKey>]
export class ZsLookup<
    ZSubject extends ZsMonoLike = SchemaOf,
    TKey extends ZsMonoLike<keyof output<ZSubject>> = ZsMonoLike<
        keyof output<ZSubject>
    >
> extends ZsMonoType<getLookup<ZSubject, TKey>, ZsLookupDef<ZSubject, TKey>> {
    readonly actsLike = z.any()
    static create<
        ZTarget extends ZsMonoLike,
        ZKey extends ZsMonoLike<keyof output<ZTarget>>
    >(what: ZTarget, key: ZKey) {
        return new ZsLookup<ZTarget, ZKey>({
            zsType: ZsTypeKind.ZsLookup,
            target: what,
            index: key
        })
    }
}
