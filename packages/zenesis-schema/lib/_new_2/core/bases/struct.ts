import type { ZsDef } from "../../../core/types.js"
import type { ZsOwner } from "../owners/owner.js"

export const __INTERNAL__ = Symbol("__INTERNAL__")

export interface ZsStructDef extends ZsDef {
    description?: string
}

export interface ZsOwnedStructDef extends ZsStructDef {
    owner: ZsOwner
    id: string
}

export abstract class ZsStruct<Def> {
    readonly def: Def

    constructor(def: Def, freeze = true) {
        this.def = { ...def }
        if (freeze) {
            Object.freeze(this.def)
        }
        Object.defineProperty(this, "def", {
            writable: false,
            configurable: false
        })
    }
}
