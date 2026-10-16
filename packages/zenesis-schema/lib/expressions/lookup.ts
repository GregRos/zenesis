import { output, z } from "zod"
import {
    ZodKindedAny,
    ZodKindedAny as ZodTypeAny,
    ZsTypeDef
} from "../core/types"
import { ZsMonoLike, ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"

export interface ZsLookupDef<
    ZTarget extends ZodTypeAny,
    TKey extends keyof output<ZTarget>
> extends ZsTypeDef {
    type: ZsTypeKind.ZsLookup
    target: ZTarget
    index: ZsMonoLike<TKey>
}

export class ZsLookup<
    ZSubject extends ZodTypeAny = ZodKindedAny,
    TKey extends keyof output<ZSubject> = keyof output<ZSubject>
> extends ZsMonoType<output<ZSubject>[TKey], ZsLookupDef<ZSubject, TKey>> {
    readonly actsLike = z.any()
    static create<
        ZTarget extends ZodTypeAny,
        TKey extends keyof output<ZTarget>
    >(what: ZTarget, key: ZsMonoLike<TKey>) {
        return new ZsLookup<ZTarget, TKey>({
            type: ZsTypeKind.ZsLookup,
            target: what,
            index: key
        })
    }
}
