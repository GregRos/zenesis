import { ZsMonoType } from "../bases/mono-type.js"
import type { $ZsTypeDef } from "../bases/zod-type.js"
import type { ZsDeclarationDef } from "../../declarations/shared.js"
import { REGISTER } from "./owner.js"
import { ZsStruct, type ZsOwnedStructDef } from "../bases/struct.js"

// Zod clones (describe, meta, refine, ...) re-run constructors with the original def; keep its ID.
function existingId(def: object): string | undefined {
    const id = (def as { id?: unknown }).id
    return typeof id === "string" && id !== "" ? id : undefined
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

export abstract class ZsOwnedMonoType<
    Monotype,
    Def extends ZsDeclarationDef & $ZsTypeDef
> extends ZsMonoType<Monotype, Def> {
    constructor(def: Omit<Def, "id" | "type"> & { type?: "custom" }) {
        super({ ...def, id: "" } as Omit<Def, "type"> & { type?: "custom" })
        this.def.id = existingId(def) ?? def.owner[REGISTER](this)
    }

    get id(): string {
        return this.def.id
    }
}
