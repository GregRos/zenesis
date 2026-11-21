import { z } from "zod"
import type { ZsMonoLike } from "../../core/constraints.js"
import { ZsTypeKind } from "../../../core/type-kind.js"
import { zenesisError } from "../../core/errors/errors.js"
import type { ZsTypeVar } from "../../core/generics/type-var.js"
import type { __INTERNAL__ } from "../../core/bases/struct.js"
import { ZsMonoType } from "../../core/bases/mono-type.js"
import type { ZsStructDef } from "../../core/bases/struct.js"
import {
    _ZsInstantiation,
    type $MakeFunction,
    type ZsInstantiation
} from "../../declarations/generics/instantiation.js"
import type { $TypesToVars } from "../../core/index.js"

export interface ZsExternalImportDef<Shape = any> extends ZsStructDef {
    zsType: ZsTypeKind.ZsExternalImport
    id: string
    name: string
    schema: ZsMonoLike<Shape>
}

export interface ImportAttrs {
    instance: any
    vars: [ZsMonoLike, ...ZsMonoLike[]]
    classLike: boolean
}

export class ZsExternalImport<
    Attrs extends ImportAttrs = ImportAttrs,
> extends ZsMonoType<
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

    static create<Shape = any>(
        name: string
    ): ZsExternalImport<Omit<ImportAttrs, "instance"> & { instance: Shape }> {
        return new ZsExternalImport<Omit<ImportAttrs, "instance"> & { instance: Shape }>({
            id: name,
            name,
            schema: z.custom<Shape>(),
            zsType: ZsTypeKind.ZsExternalImport
        })
    }
}
