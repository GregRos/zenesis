import { ZsModuleKind } from "../core/type-kind"
import { ZsModule, ZsModuleDef } from "./base-module"
import { ZsExternalImport } from "./foreign-import"

export interface ZsExternalModuleDef
    extends ZsModuleDef<ZsModuleKind.External> {
    readonly name: string
}

export class ZsExternalModule extends ZsModule<ZsExternalModuleDef> {
    readonly isZenesis = false
    static create(name: string): ZsExternalModule {
        return new ZsExternalModule({
            moduleType: ZsModuleKind.External,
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
