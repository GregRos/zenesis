import { SchemaOf, ZsTypeDef } from "../core/types.js"
import { output, z } from "zod"
import { ZsMonoType, type ZsMonoLike } from "../core/mono-type.js"
import { ZsTypeKind } from "../core/type-kind.js"

export interface ZsKeyofDef<Of extends ZsMonoLike> extends ZsTypeDef {
    type: ZsTypeKind.ZsKeyof
    of: Of
}

export const PropertyKey = z.union([z.string(), z.number(), z.symbol()])

export class ZsKeyof<ZOf extends ZsMonoLike = SchemaOf> extends ZsMonoType<
    keyof output<ZOf>,
    ZsKeyofDef<ZOf>
> {
    readonly actsLike = PropertyKey

    get of() {
        return this.def.of
    }

    static create<Container extends ZsMonoLike>(what: Container) {
        return new ZsKeyof<Container>({
            type: ZsTypeKind.ZsKeyof,
            of: what
        })
    }
}
