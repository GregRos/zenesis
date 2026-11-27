import { __VALIDATES_LIKE__ } from "../../core/symbols.js"
import { output, z } from "zod"
import type { $ZsTypeDef } from "../../core/bases/schema/zod-type.js"
import { ZsMonoType } from "../../core/bases/schema/mono-type.js"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsTypeKind } from "../../core/type-kind.js"

export interface ZsLookupDef<ZResult extends $ZsMonoLike = $ZsMonoLike> extends $ZsTypeDef {
    zsType: ZsTypeKind.ZsLookup
    target: $ZsMonoLike
    key: $ZsMonoLike
}

type getLookup<
    ZTarget extends $ZsMonoLike,
    ZKey extends $ZsMonoLike<keyof output<ZTarget>>
> = output<ZTarget>[output<ZKey>]

export class ZsLookup<TResult extends $ZsMonoLike = $ZsMonoLike> extends ZsMonoType<
    TResult,
    ZsLookupDef<TResult>
> {
    protected [__VALIDATES_LIKE__]() {
        return z.any()
    }
    static create<ZTarget extends $ZsMonoLike, ZKey extends $ZsMonoLike<keyof output<ZTarget>>>(
        what: ZTarget,
        key: ZKey
    ) {
        return new ZsLookup<getLookup<ZTarget, ZKey>>({
            zsType: ZsTypeKind.ZsLookup,
            target: what,
            key: key
        })
    }
}
