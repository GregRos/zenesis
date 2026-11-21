import { ZsModuleKind } from "../../../core/type-kind.js"
import { zenesisError } from "../../../errors.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct.js"
import { ZsOwnedStruct } from "../../core/owners/owned-nodes.js"
import { REGISTER, type ZsOwner } from "../../core/owners/owner.js"
import { ZsExternalImport } from "../external-import/external-import.js"
import type { ZsWorld } from "../world.js"
import { ZsExternalModuleBuilder } from "./builder.js"

export interface ZsExternalModuleDef<Name extends string = string>
    extends ZsOwnedStructDef {
    zsType: ZsModuleKind.External
    name: Name
    owner: ZsWorld
}

export class ZsExternalModule<Name extends string = string>
    extends ZsOwnedStruct<ZsExternalModuleDef<Name>>
    implements ZsOwner
{
    private readonly _imports: ZsExternalImport[] = []
    private readonly _names = new Set<string>()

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
        if (import_.def.owner !== this) {
            return zenesisError({
                code: "import/foreign-node",
                message: `Import "${import_.name}" belongs to a different module`
            })
        }
        if (this._names.has(import_.name)) {
            return zenesisError({
                code: "import/name-collision",
                message: `An import named "${import_.name}" already exists in this module`
            })
        }
        this._names.add(import_.name)
        this._imports.push(import_)
        return `${this.def.id}:${import_.name}`
    }

    import<As = any>() {
        return ZsExternalImport.create<As>(this)
    }

    static create(owner?: ZsWorld) {
        return new ZsExternalModuleBuilder({}, { owner })
    }
}
