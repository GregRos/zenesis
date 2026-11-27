import { __VALIDATES_LIKE__, type __INTERNAL__ } from "../../core/symbols.js"
import { z } from "zod"
import type { $Has_GenericSignature, $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsDeclKind } from "../../declarations/kinds.js"
import { zenesisError } from "../../core/errors/errors.js"
import type { ZsTypeVar } from "../../core/generics/type-var.js"
import { ZsMonoType } from "../../core/bases/schema/mono-type.js"
import type { ZsOwnedStructDef, ZsStructDef } from "../../core/bases/struct/struct.js"
import {
    _ZsInstantiation,
    type $MakeFunction,
    type ZsInstantiation
} from "../../expressions/generic/instantiation.js"
import { REGISTER, ZsOwnedMonoType } from "../../core/index.js"
import type { ZsExternalModule } from "./external-module.js"

export interface ZsExternalImportDef<Shape = any> extends ZsOwnedStructDef {
    zsType: ZsDeclKind.ExternalImport
    id: string
    name: string
    owner: ZsExternalModule
    schema: $ZsMonoLike<Shape>
}

export interface ImportAttrs {
    instance: any
    vars: [$ZsMonoLike, ...$ZsMonoLike[]]
    classLike: boolean
}
export type $TypesToVars<Types extends any[]> = {
    [K in keyof Types]: ZsTypeVar<string, Types[K]>
}
export class ZsExternalImport<Attrs extends ImportAttrs = ImportAttrs> extends ZsOwnedMonoType<
    Attrs["instance"],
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
    protected [__VALIDATES_LIKE__](): $ZsMonoLike<Attrs["instance"]> {
        return this.def.schema
    }
    resolveInstanceValidator() {
        return this[__VALIDATES_LIKE__]()
    }

    make: $MakeFunction<this> = function (this: any, ...args) {
        if (args.length === 0) {
            return zenesisError({
                code: "import/empty-type-args",
                message: "External instantiations require at least one type argument."
            })
        }
        return _ZsInstantiation.create(this, args) as any
    }

    static create<Shape = any>(
        name: string,
        owner: ZsExternalModule
    ): ZsExternalImport<Omit<ImportAttrs, "instance"> & { instance: Shape }> {
        return new ZsExternalImport<Omit<ImportAttrs, "instance"> & { instance: Shape }>({
            name,
            owner: owner,
            schema: z.custom<Shape>(),
            zsType: ZsDeclKind.ExternalImport
        })
    }
}
