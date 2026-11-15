import { z } from "zod"
import { $ZsTypeDef } from "../core/types.js"
import { ZsMonoType } from "../core/mono-type.js"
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
