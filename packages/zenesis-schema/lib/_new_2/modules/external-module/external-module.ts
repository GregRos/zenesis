import { ZsModuleKind } from "../../../core/type-kind.js"
import { zenesisError } from "../../core/errors/errors.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct.js"
import { ZsOwnedStruct } from "../../core/owners/owned-nodes.js"
import { REGISTER, type ZsOwner } from "../../core/owners/owner.js"
import { ZsExternalImport } from "../external-import/external-import.js"
import type { ZsWorld } from "../world.js"
import { ZsExternalModuleBuilder } from "./builder.js"

export interface ZsExternalModuleDef<Name extends string = string> extends ZsOwnedStructDef {
    zsType: ZsModuleKind.External
    name: Name
    owner: ZsWorld
}

export class ZsExternalModule<Name extends string = string>
    extends ZsOwnedStruct<ZsExternalModuleDef<Name>>
    implements ZsOwner
{
    private readonly _imports: ZsExternalImport[] = []

    get name() {
        return this.def.name
    }
    get imports(): readonly ZsExternalImport[] {
        return this._imports
    }

    [REGISTER](import_: ZsExternalImport): string {
        if (!(import_ instanceof ZsExternalImport)) {
            return zenesisError({
                code: "import/invalid-node",
                message: "External modules can only own external imports."
            })
        }
        this._imports.push(import_)
        return `${this.def.id}:${import_.name}#${this._imports.length}`
    }

    import<Shape = any>(name: string) {
        if (this._imports.some(import_ => import_.name === name)) {
            return zenesisError({
                code: "import/name-collision",
                message: `An import named "${name}" already exists in this module`
            })
        }
        const import_ = ZsExternalImport.create<Shape>(name)
        this._imports.push(import_)
        return import_
    }

    static create(owner?: ZsWorld) {
        return new ZsExternalModuleBuilder({}, { owner })
    }
}
