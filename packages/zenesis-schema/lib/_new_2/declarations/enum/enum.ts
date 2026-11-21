import { doddlify } from "doddle"
import { z } from "zod"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { EnumLike } from "../../members/shared.js"
import { ZsOwnedMonoType } from "../../core/owners/owned-nodes.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import type { ZsDeclarationDef } from "../shared.js"
import { ZsEnumBuilder, type ZsEnumAttrs } from "./builder.js"

export interface ZsEnumDef<
    Name extends string = string,
    Enum extends EnumLike = EnumLike
> extends ZsDeclarationDef,
        ZsEnumAttrs<Enum> {
    name: Name
    zsType: ZsDeclKind.Enum
}

export class ZsEnum<
    Name extends string = string,
    Enum extends EnumLike = EnumLike
> extends ZsOwnedMonoType<
    Enum[keyof Enum],
    ZsEnumDef<Name, Enum> & { type: "custom" }
> {
    get name() {
        return this.def.name
    }

    @doddlify
    get actsLike() {
        return z.enum(this.def.definition)
    }

    static create<Enum extends EnumLike>(
        definition: Enum,
        owner?: ZsOwner
    ): ZsEnumBuilder<Enum> {
        return new ZsEnumBuilder<Enum>({ definition }, { owner })
    }
}
