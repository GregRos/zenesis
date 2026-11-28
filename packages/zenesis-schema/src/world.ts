import { ZsModuleKind } from "./modules/kinds.js"
import { zenesisError } from "./core/errors/errors.js"
import { ZsStruct } from "./core/bases/struct/struct.js"
import { REGISTER, type ZsOwner } from "./core/owners/owner.js"
import { ZsFile, type FileProducer } from "./modules/file/file.js"
import { ZsExternalModule } from "./modules/external-module/external-module.js"
import { ZsAmbient } from "./modules/ambient/ambient.js"
import type { ImportAttrs } from "./modules/external-module/external-import.js"
import type { $Has_DeclarationShape } from "./core/bases/constraints.js"

export interface ZsWorldDef {
    zsType: "zs_world"
    name: string
    id: string
}

export class ZsWorld extends ZsStruct<ZsWorldDef> implements ZsOwner {
    private readonly _files: ZsFile[] = []
    private readonly _names = new Set<string>()
    private readonly _ambients = new Map<string, ZsAmbient>()

    get name() {
        return this.def.name
    }
    get id() {
        return this.def.id
    }

    get files(): readonly ZsFile[] {
        return this._files
    }

    /** Ambient types known to this world, keyed by name. */
    get ambients(): ReadonlyMap<string, ZsAmbient> {
        return this._ambients
    }

    /** @internal */
    [REGISTER](module: ZsFile | ZsAmbient): string {
        if (module instanceof ZsAmbient) {
            return this._registerAmbient(module)
        }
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
        } else {
            return zenesisError({
                code: "world/invalid-module",
                message: "Worlds can only own files"
            })
        }
        this._names.add(module.name)
        return `${this.id}:${module.name}`
    }

    private _registerAmbient(ambient: ZsAmbient): string {
        if (ambient.def.owner !== this) {
            return zenesisError({
                code: "world/foreign-ambient",
                message: `Ambient type "${ambient.name}" belongs to a different world`
            })
        }
        if (this._ambients.has(ambient.name)) {
            return zenesisError({
                code: "world/ambient-collision",
                message: `An ambient type named "${ambient.name}" already exists in this world`
            })
        }
        this._ambients.set(ambient.name, ambient)
        return `${this.id}:ambient:${ambient.name}`
    }

    file<Decls extends $Has_DeclarationShape>(producer: FileProducer<Decls>) {
        return ZsFile.create(producer, this)
    }
    external<Name extends string>(name: Name) {
        return ZsExternalModule.create(name)
    }

    /**
     * Gets the ambient type `name`, a global type that is referenced by name without being declared
     * or imported. Calling this again with the same name returns the same type.
     */
    ambient<Shape = any>(name: string) {
        const existing = this._ambients.get(name) ?? ZsAmbient.create<Shape>(name, this)
        return existing as ZsAmbient<Omit<ImportAttrs, "instance"> & { instance: Shape }>
    }

    static create(name: string) {
        return new ZsWorld({ zsType: "zs_world", name, id: name })
    }
}
