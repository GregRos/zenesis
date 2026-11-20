import { ZsStruct } from "./struct.js"
import type { $ZsTypeDef, ZsDef } from "../core/types.js"
import { ZsMonoType } from "../core/mono-type.js"
import { zenesisError } from "../index.js"
import { OriginContextTracker, REGISTER, type ZsOwner } from "./owner.js"

export const CLASS_SHAPE = Symbol("__CLASS_SHAPE__")
export interface ZsClassShaped {
    [CLASS_SHAPE]: any
}
export type $ClassShape<T extends ZsClassShaped> = T[typeof CLASS_SHAPE]

export interface ZsBaseExtras {
    description?: string
    owner?: ZsOwner
}

export abstract class ZsBuilder<Attrs, Extras = ZsBaseExtras> {
    protected _extras: Partial<Extras & ZsBaseExtras>
    constructor(
        protected _attrs: Attrs,
        _extras?: Extras & ZsBaseExtras
    ) {
        this._extras = _extras ?? {}
    }

    protected _requireDefaultOwner() {
        return (
            this._extras.owner ??
            OriginContextTracker.current ??
            zenesisError({
                code: "declaration/missing-owner",
                message: "No owner context available."
            })
        )
    }

    protected _withExtras(extras: { description?: string }): this {
        return new (this.constructor as any)(this._attrs, {
            ...this._extras,
            ...extras
        })
    }
}

export interface ZsStructDef extends ZsDef {
    description?: string
}
export interface ZsOwnedStructDef extends ZsStructDef {
    owner: ZsOwner
    id: string
}
export interface ZsDeclarationDef extends ZsOwnedStructDef {
    exported?: boolean
}
export class ZsOwnedStruct<
    Def extends ZsOwnedStructDef = ZsOwnedStructDef
> extends ZsStruct<Def> {
    constructor(def: Omit<Def, "id">) {
        // Registration and export marking populate owned metadata after construction.
        super({ ...def, id: "" } as Def, false)
        this.def.id = def.owner[REGISTER](this)
    }
}

export abstract class ZsOwnedMonoType<
    Monotype,
    Def extends ZsDeclarationDef & $ZsTypeDef
> extends ZsMonoType<Monotype, Def> {
    constructor(def: Omit<Def, "id" | "type"> & { type?: "custom" }) {
        super({ ...def, id: "" } as Omit<Def, "type"> & { type?: "custom" })
        this.def.id = def.owner[REGISTER](this)
    }
}
