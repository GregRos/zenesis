import { ZsModuleKind } from "../core/type-kind.js"
import { zenesisError } from "./core/errors/errors.js"
import { ZsStruct } from "./core/bases/struct.js"
import { REGISTER, type ZsOwner } from "./core/owners/owner.js"
import { ZsFile, type FileProducer } from "./modules/file/file.js"
import { ZsExternalModule } from "./modules/external-module/external-module.js"
import type { ZsDeclarationLike } from "./modules/declaration-provider/declaration-provider.js"

export interface ZsWorldDef {
    zsType: "zs_world"
    name: string
    id: string
}

export class ZsWorld extends ZsStruct<ZsWorldDef> implements ZsOwner {
    private readonly _files: ZsFile[] = []
    private readonly _imports: ZsExternalModule[] = []
    private readonly _names = new Set<string>()

    get name() {
        return this.def.name
    }
    get files(): readonly ZsFile[] {
        return this._files
    }
    get imports(): readonly ZsExternalModule[] {
        return this._imports
    }

    [REGISTER](module: ZsFile | ZsExternalModule): string {
        if (module.def.owner !== this) {
            return zenesisError({
                code: "world/foreign-module",
                message: `Module "${module.name}" belongs to a different world`
            })
        }
        if (this._names.has(module.name)) {
            return zenesisError({
                code: "world/name-collision",
                message: `A module named "${module.name}" already exists in this world`
            })
        }
        if (module.def.zsType === ZsModuleKind.File && module instanceof ZsFile) {
            this._files.push(module)
        } else if (module instanceof ZsExternalModule) {
            this._imports.push(module)
        } else {
            return zenesisError({
                code: "world/invalid-module",
                message: "Worlds can only own files and external modules"
            })
        }
        this._names.add(module.name)
        return `${this.def.id}:${module.name}`
    }

    file<Decls extends ZsDeclarationLike>(producer: FileProducer<Decls>) {
        return ZsFile.create(producer, this)
    }
    externalModule() {
        return ZsExternalModule.create(this)
    }

    static create(name: string) {
        return new ZsWorld({ zsType: "zs_world", name, id: name })
    }
}
