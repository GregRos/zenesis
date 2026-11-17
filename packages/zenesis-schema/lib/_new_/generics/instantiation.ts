import { ZsMonoType, type ZsMonoLike } from "../../core/mono-type.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import type { $ZsTypeDef } from "../../core/types.js"
import { zenesisError } from "../../errors.js"
import type { ZsDeclareGeneric } from "../core/struct.js"

export interface ZsInstantiationDef<
    Generic extends ZsDeclareGeneric,
    Args extends readonly ZsMonoLike[]
> extends $ZsTypeDef {
    readonly zsType: ZsTypeKind.ZsInstantiation
    readonly generic: Generic
    readonly typeArgs: Args
}

export class ZsInstantiation<
    Generic extends ZsDeclareGeneric = ZsDeclareGeneric,
    Args extends readonly ZsMonoLike[] = readonly ZsMonoLike[]
> extends ZsMonoType<
    Generic["def"]["inner"]["__TYPE__"],
    ZsInstantiationDef<Generic, Args>
> {
    get actsLike() {
        return this.def.generic.binding.schema
    }

    get shape(): Generic["def"]["inner"]["__SHAPE__"] {
        return this.def.generic.shape
    }

    get body() {
        return this.def.generic.body
    }

    static create<
        Generic extends ZsDeclareGeneric,
        const Args extends readonly ZsMonoLike[]
    >(generic: Generic, args: Args): ZsInstantiation<Generic, Readonly<Args>> {
        if (args.length !== generic.vars.length) {
            return zenesisError({
                code: "generic/argument-count",
                message: `Expected ${generic.vars.length} type arguments, received ${args.length}.`
            })
        }
        return new ZsInstantiation({
            zsType: ZsTypeKind.ZsInstantiation,
            generic,
            typeArgs: Object.freeze([...args]) as Readonly<Args>
        })
    }
}
