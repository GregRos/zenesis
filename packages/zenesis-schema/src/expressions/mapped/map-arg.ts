import { __VALIDATES_LIKE__ } from "../../core/symbols.js"
import { output } from "zod"
import { declarationIds } from "../../core/id-provider.js"
import type { $ZsTypeDef } from "../../core/bases/schema/zod-type.js"
import { ZsMonoType } from "../../core/bases/schema/mono-type.js"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsTypeKind } from "../../core/type-kind.js"

export interface ZsMappedKeyRefDef<In extends $ZsMonoLike<any>> extends $ZsTypeDef {
    id: number
    zsType: ZsTypeKind.ZsMappingKeyRef
    name: string
    in: In
}

export class ZsMappedKeyRef<ZIn extends $ZsMonoLike = $ZsMonoLike> extends ZsMonoType<
    output<ZIn>,
    ZsMappedKeyRefDef<ZIn>
> {
    protected [__VALIDATES_LIKE__]() {
        return this.def.in
    }

    get name() {
        return this.def.name
    }

    get id() {
        return this.def.id
    }

    static create<In extends $ZsMonoLike>(name: string, in_: In) {
        return new ZsMappedKeyRef<In>({
            id: declarationIds.next(),
            zsType: ZsTypeKind.ZsMappingKeyRef,
            name,
            in: in_
        })
    }
}
