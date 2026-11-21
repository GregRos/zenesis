import { z } from "zod"
import type { ZsMonoLike } from "../../../core/mono-type.js"
import { ZsTypeKind } from "../../../core/type-kind.js"
import { zenesisError } from "../../../errors.js"
import type { ZsTypeVar } from "../../../generics/type-var.js"
import type { __INTERNAL__ } from "../../core/bases/struct.js"
import { ZsOwnedMonoType } from "../../core/owners/owned-nodes.js"
import type { ZsDeclarationDef } from "../../declarations/shared.js"
import {
    _ZsInstantiation,
    type ZsInstantiation
} from "../../declarations/generics/instantiation.js"
import type { ZsExternalModule } from "../external-module/external-module.js"
import {
    ZsExternalImportBuilder,
    type ZsExternalImportAttrs
} from "./builder.js"

export interface ZsExternalImportDef<
    Name extends string = string,
    As = any
> extends ZsDeclarationDef, ZsExternalImportAttrs<As> {
    zsType: ZsTypeKind.ZsExternalImport
    name: Name
    owner: ZsExternalModule
}

export class ZsExternalImport<Name extends string = string, As = any>
    extends ZsOwnedMonoType<
        As,
        ZsExternalImportDef<Name, As> & { type: "custom" }
    >
{
    declare [__INTERNAL__]: {
        vars: ZsTypeVar[]
        instanceType: As
        classShape: As
    }
    get name() {
        return this.def.name
    }
    get origin() {
        return this.def.owner
    }
    get actsLike(): ZsMonoLike<As> {
        return this.def.schema
    }
    get instanceSchema() {
        return this.actsLike
    }

    make<Args extends [z.ZodType, ...z.ZodType[]]>(
        ...args: Args
    ): ZsInstantiation<this, Args> {
        if (args.length === 0) {
            return zenesisError({
                code: "import/empty-type-args",
                message: "External instantiations require at least one type argument."
            })
        }
        return _ZsInstantiation.create(this, args)
    }

    static create<As = any>(owner?: ZsExternalModule) {
        return new ZsExternalImportBuilder<As>(
            { schema: z.custom<As>() },
            { owner }
        )
    }
}
