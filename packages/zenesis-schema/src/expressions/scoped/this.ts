import { __VALIDATES_LIKE__ } from "../../core/symbols.js"
import { z } from "zod"
import type { $ZsTypeDef } from "../../core/bases/schema/zod-type.js"
import { ZsMonoType } from "../../core/bases/schema/mono-type.js"
import { ZsTypeKind } from "../../core/type-kind.js"

export interface ZsThisDef extends $ZsTypeDef {
    zsType: ZsTypeKind.ZsThis
}

export class ZsThis extends ZsMonoType<any, ZsThisDef> {
    protected [__VALIDATES_LIKE__]() {
        return z.any()
    }
    static create() {
        return new ZsThis({ zsType: ZsTypeKind.ZsThis })
    }
}
