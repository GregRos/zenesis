import { __VALIDATES_LIKE__ } from "../../core/symbols.js"
import type { $ZsTypeDef } from "../../core/bases/schema/zod-type.js"
import { output, z } from "zod"
import { ZsMonoType } from "../../core/bases/schema/mono-type.js"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsTypeKind } from "../../core/type-kind.js"

export interface ZsKeyofDef<Of extends $ZsMonoLike> extends $ZsTypeDef {
    zsType: ZsTypeKind.ZsKeyof
    of: Of
}

export const PropertyKey = z.union([z.string(), z.number(), z.symbol()])

export class ZsKeyof<ZOf extends $ZsMonoLike = $ZsMonoLike> extends ZsMonoType<
    keyof output<ZOf>,
    ZsKeyofDef<ZOf>
> {
    protected [__VALIDATES_LIKE__]() {
        return PropertyKey
    }

    get of() {
        return this.def.of
    }

    static create<Container extends $ZsMonoLike>(what: Container) {
        return new ZsKeyof<Container>({
            zsType: ZsTypeKind.ZsKeyof,
            of: what
        })
    }
}
