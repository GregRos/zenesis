import { z } from "zod"
import type { ZsMonoLike } from "../../core/constraints.js"
import { ZsTypeKind } from "../../../core/type-kind.js"
import { zenesisError } from "../../core/errors/errors.js"
import type { ZsTypeVar } from "../../core/generics/type-var.js"
import type { __INTERNAL__ } from "../../core/bases/struct.js"
import { ZsOwnedMonoType } from "../../core/owners/owned-nodes.js"
import type { ZsDeclarationDef } from "../../declarations/shared.js"
import {
    _ZsInstantiation,
    type $MakeFunction,
    type ZsInstantiation
} from "../../declarations/generics/instantiation.js"
import type { ZsExternalModule } from "../external-module/external-module.js"
import type { $TypesToVars } from "../../core/index.js"

export interface ZsExternalImportDef<Shape = any> extends ZsDeclarationDef {
    zsType: ZsTypeKind.ZsExternalImport
    name: string
    owner: ZsExternalModule
    schema: ZsMonoLike<Shape>
}

export interface ImportAttrs {
    instance: any
    vars: [ZsMonoLike, ...ZsMonoLike[]]
    classLike: boolean
}

export class ZsExternalImport<Attrs extends ImportAttrs = ImportAttrs> extends ZsOwnedMonoType<
    Attrs,
    ZsExternalImportDef<Attrs["instance"]> & { type: "custom" }
> {
    declare [__INTERNAL__]: {
        vars: $TypesToVars<Attrs["vars"]>
        instanceType: Attrs["instance"]
        classShape: Attrs["classLike"] extends true ? Attrs["instance"] : never
    }
    get name() {
        return this.def.name
    }
    get origin() {
        return this.def.owner
    }
    get actsLike(): ZsMonoLike<Attrs["instance"]> {
        return this.def.schema
    }
    get instanceSchema() {
        return this.actsLike
    }

    make: $MakeFunction<this> = (...args: any) => {
        if (args.length === 0) {
            return zenesisError({
                code: "import/empty-type-args",
                message: "External instantiations require at least one type argument."
            })
        }
        return _ZsInstantiation.create(this, args)
    }

    static create<Shape = any>(name: string, owner: ZsExternalModule) {
        return new ZsExternalImport({
            name,
            owner: owner,
            schema: z.custom<Shape>(),
            zsType: ZsTypeKind.ZsExternalImport
        })
    }
}
