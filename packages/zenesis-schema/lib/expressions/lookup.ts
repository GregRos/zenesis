import { TypeOf, z } from "zod"
import {
    ZodKindedAny,
    ZodKindedAny as ZodTypeAny,
    ZsTypeDef
} from "../core/types"
import { ZsMonoLike, ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"

export interface ZsLookupDef<
    ZTarget extends ZodTypeAny,
    TKey extends keyof TypeOf<ZTarget>
> extends ZsTypeDef {
    type: ZsTypeKind.ZsLookup
    target: ZTarget
    index: ZsMonoLike<TKey>
}

export class ZsLookup<
    ZSubject extends ZodTypeAny = ZodKindedAny,
    TKey extends keyof TypeOf<ZSubject> = keyof TypeOf<ZSubject>
> extends ZsMonoType<TypeOf<ZSubject>[TKey], ZsLookupDef<ZSubject, TKey>> {
    readonly actsLike = z.any()
    static create<
        ZTarget extends ZodTypeAny,
        TKey extends keyof TypeOf<ZTarget>
    >(what: ZTarget, key: ZsMonoLike<TKey>) {
        return new ZsLookup<ZTarget, TKey>({
            type: ZsTypeKind.ZsLookup,
            target: what,
            index: key
        })
    }
}
