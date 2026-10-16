import {
    ZodKindedAny,
    ZodKindedAny as ZodTypeAny,
    ZsTypeDef
} from "../core/types"
import { output, z } from "zod"
import { ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"

export interface ZsKeyofDef<Of extends ZodTypeAny> extends ZsTypeDef {
    type: ZsTypeKind.ZsKeyof
    of: Of
}

export const PropertyKey = z.union([z.string(), z.number(), z.symbol()])

export class ZsKeyof<ZOf extends ZodTypeAny = ZodKindedAny> extends ZsMonoType<
    keyof output<ZOf>,
    ZsKeyofDef<ZOf>
> {
    readonly actsLike = PropertyKey

    get of() {
        return this.def.of
    }

    static create<Container extends ZodTypeAny>(what: Container) {
        return new ZsKeyof<Container>({
            type: ZsTypeKind.ZsKeyof,
            of: what
        })
    }
}
