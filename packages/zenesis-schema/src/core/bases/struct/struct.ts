import { REGISTER, type ZsOwner } from "../../owners/owner.js"

export interface ZsDef {
    zsType: string
}

export interface ZsStructDef extends ZsDef {
    description?: string
}

export interface ZsOwnedStructDef extends ZsStructDef {
    owner: ZsOwner
    id: string
}

export abstract class ZsStruct<Def> {
    readonly def: Def

    constructor(def: Def) {
        this.def = { ...def }

        Object.defineProperty(this, "def", {
            writable: false,
            configurable: false
        })
    }
}

export class ZsOwnedStruct<Def extends ZsOwnedStructDef = ZsOwnedStructDef> extends ZsStruct<Def> {
    constructor(def: Omit<Def, "id"> & { id?: string }) {
        super({ ...def, id: "" } as Def)
        this.def.id = def.id ?? def.owner[REGISTER](this)
    }

    get id(): string {
        return this.def.id
    }
}
