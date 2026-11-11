import { ZsModuleKind } from "../core/type-kind.js"
import { ZsModule, ZsModuleDef } from "./base-module.js"
import { ZsExternalImport } from "./foreign-import.js"

export interface ZsExternalModuleDef
    extends ZsModuleDef<ZsModuleKind.External> {
    readonly name: string
}

export class ZsExternalModule extends ZsModule<ZsExternalModuleDef> {
    readonly isZenesis = false
    static create(name: string): ZsExternalModule {
        return new ZsExternalModule({
            type: ZsModuleKind.External,
            name: name
        })
    }

    get name() {
        return this.def.name
    }

    import<As extends object = any>(name: string): ZsExternalImport<As> {
        return ZsExternalImport.create(this, name)
    }
}
