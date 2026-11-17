import { z } from "zod"
import type { EnumLike } from "../../core/types.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import { ZsStructType } from "../core/struct.js"

export interface ZsEnumDef<Enum extends EnumLike> {
    readonly zsType: ZsTypeKind.ZsEnum
    readonly definition: Readonly<Enum>
}

export class ZsEnum<Enum extends EnumLike = EnumLike> extends ZsStructType<
    Enum[keyof Enum],
    undefined,
    ZsEnumDef<Enum>
> {
    static create<const Enum extends EnumLike>(definition: Enum) {
        return new ZsEnum({
            zsType: ZsTypeKind.ZsEnum,
            definition: Object.freeze({ ...definition })
        })
    }

    _bind() {
        return {
            schema: z.enum(this.def.definition),
            shape: undefined
        }
    }
}
