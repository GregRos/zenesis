import { __VALIDATES_LIKE__, type __INTERNAL__ } from "../../core/symbols.js"
import { z } from "zod"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import { zenesisError } from "../../core/errors/errors.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct/struct.js"
import { ZsOwnedMonoType } from "../../core/bases/schema/mono-type.js"
import { _ZsInstantiation, type $MakeFunction } from "../../expressions/generic/instantiation.js"
import type { ImportAttrs, $TypesToVars } from "../external-module/external-import.js"
import type { ZsWorld } from "../../world.js"

export interface ZsAmbientDef<Shape = any> extends ZsOwnedStructDef {
    zsType: ZsTypeKind.ZsAmbient
    id: string
    name: string
    owner: ZsWorld
    schema: $ZsMonoLike<Shape>
}

/**
 * A type that exists globally in the emitted code without being declared or imported, such as
 * `Thing` from a global `.d.ts`. Created with `world.ambient("Thing")`. Like an external import, it
 * has an arbitrary shape and can be instantiated with type arguments.
 */
export class ZsAmbient<Attrs extends ImportAttrs = ImportAttrs> extends ZsOwnedMonoType<
    Attrs["instance"],
    ZsAmbientDef<Attrs["instance"]> & { type: "custom" }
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

    make: $MakeFunction<this> = function (this: any, ...args) {
        if (args.length === 0) {
            return zenesisError({
                code: "ambient/empty-type-args",
                message: "Ambient instantiations require at least one type argument."
            })
        }
        return _ZsInstantiation.create(this, args) as any
    }

    static create<Shape = any>(
        name: string,
        owner: ZsWorld
    ): ZsAmbient<Omit<ImportAttrs, "instance"> & { instance: Shape }> {
        return new ZsAmbient<Omit<ImportAttrs, "instance"> & { instance: Shape }>({
            name,
            owner,
            schema: z.custom<Shape>(),
            zsType: ZsTypeKind.ZsAmbient
        })
    }
}
