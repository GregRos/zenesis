import { ZsDeclKind } from "../../core/declaration-kind.js"
import type { ZsTypeKind } from "../../core/type-kind.js"
import type { ZsOwner } from "../core/owner.js"
import {
    ZsStructGeneric,
    type ZsStructType,
    type ZsDeclaredSelf
} from "../core/struct.js"
import type { ZsTypeVars } from "./type-vars.js"

export type ZsGeneralizableType = ZsStructType & {
    readonly def: {
        readonly zsType:
            | ZsTypeKind.ZsClass
            | ZsTypeKind.ZsInterface
            | ZsTypeKind.TypeAlias
    }
}

export interface ZsGenericDef<
    Inner extends ZsGeneralizableType,
    Vars extends ZsTypeVars
> {
    readonly zsType: ZsDeclKind.Generic
    readonly innerType: Inner
    readonly vars: Readonly<Vars>
}

export class ZsGeneric<
    Inner extends ZsGeneralizableType = ZsGeneralizableType,
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsStructGeneric<
    Inner["__TYPE__"],
    Inner["__SHAPE__"],
    Readonly<Vars>,
    ZsGenericDef<Inner, Vars>
> {
    get vars(): Readonly<Vars> {
        return this.def.vars
    }

    static create<Inner extends ZsGeneralizableType, Vars extends ZsTypeVars>(
        innerType: Inner,
        vars: Vars
    ) {
        return new ZsGeneric(
            {
                zsType: ZsDeclKind.Generic,
                innerType,
                vars: Object.freeze([...vars]) as Readonly<Vars>
            },
            innerType.owner
        )
    }

    _bind(self: ZsDeclaredSelf, owner: ZsOwner) {
        return this.def.innerType._bind(self, owner)
    }
}
