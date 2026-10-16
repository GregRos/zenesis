import { z } from "zod"
import { ZsTypeDef } from "../core/types"
import { ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"

export interface ZsThisDef extends ZsTypeDef {
    type: ZsTypeKind.ZsThis
}

export class ZsThis extends ZsMonoType<any, ZsThisDef> {
    readonly actsLike = z.any()
    static create() {
        return new ZsThis({ type: ZsTypeKind.ZsThis })
    }
}
