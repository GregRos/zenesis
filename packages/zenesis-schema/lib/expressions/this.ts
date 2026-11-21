import { z } from "zod"
import type { $ZsTypeDef } from "../core/bases/zod-type.js"
import { ZsMonoType } from "../core/bases/mono-type.js"
import { ZsTypeKind } from "../core/type-kind.js"

export interface ZsThisDef extends $ZsTypeDef {
    zsType: ZsTypeKind.ZsThis
}

export class ZsThis extends ZsMonoType<any, ZsThisDef> {
    readonly actsLike = z.any()
    static create() {
        return new ZsThis({ zsType: ZsTypeKind.ZsThis })
    }
}
