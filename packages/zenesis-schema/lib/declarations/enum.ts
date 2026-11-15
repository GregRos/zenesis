import { EnumLike, type $ZsExportableTypeDef } from "../core/types.js"
import { z } from "zod"
import { declarationIds } from "../core/id-provider.js"
import { ZsDeclKind } from "../core/declaration-kind.js"
import { ZsMonoType } from "../core/mono-type.js"
import { ZsTypeKind } from "../core/type-kind.js"

export interface ZsEnumDef<Name extends string, Type extends EnumLike>
    extends $ZsExportableTypeDef {
    name: Name
    zsType: ZsTypeKind.ZsEnum
    definition: Type
}

export class ZsEnum<
    Name extends string = string,
    Enum extends EnumLike = any
> extends ZsMonoType<Enum[keyof Enum], ZsEnumDef<Name, Enum>> {
    readonly name = this.def.name
    readonly actsLike = z.enum(this.def.definition)
    readonly declaration = "enum"
    static create<Name extends string, Enum extends EnumLike>(
        name: Name,
        definition: Enum
    ) {
        return new ZsEnum({
            id: declarationIds.next(),
            zsType: ZsTypeKind.ZsEnum,
            name,
            definition
        })
    }
}
