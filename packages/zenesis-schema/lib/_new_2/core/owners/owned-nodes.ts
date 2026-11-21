import { ZsMonoType } from "../../../core/mono-type.js"
import type { $ZsTypeDef } from "../../../core/types.js"
import type { ZsDeclarationDef } from "../../declarations/shared.js"
import { REGISTER } from "./owner.js"
import { ZsStruct, type ZsOwnedStructDef } from "../bases/struct.js"

export class ZsOwnedStruct<
    Def extends ZsOwnedStructDef = ZsOwnedStructDef
> extends ZsStruct<Def> {
    constructor(def: Omit<Def, "id">) {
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
