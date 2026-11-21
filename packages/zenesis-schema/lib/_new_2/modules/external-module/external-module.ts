import { ZsModuleKind } from "../../../modules/kinds.js"
import { zenesisError } from "../../core/errors/errors.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct.js"
import { ZsOwnedStruct } from "../../core/owners/owned-nodes.js"
import { REGISTER, type ZsOwner } from "../../core/owners/owner.js"
import { ZsExternalImport } from "./external-import.js"
import type { ZsWorld } from "../../world.js"
import { ZsExternalModuleBuilder } from "./builder.js"

export interface ZsExternalModuleDef<Name extends string = string> extends ZsOwnedStructDef {
    zsType: ZsModuleKind.External
    name: Name
    owner: ZsWorld
}

export class ZsExternalModule<Name extends string = string> extends ZsOwnedStruct<
    ZsExternalModuleDef<Name>
> {
    get name() {
        return this.def.name
    }

    import<Shape = any>(name: string) {
        const import_ = ZsExternalImport.create<Shape>(name)
        return import_
    }

    static create(owner?: ZsWorld) {
        return new ZsExternalModuleBuilder({}, { owner })
    }
}
