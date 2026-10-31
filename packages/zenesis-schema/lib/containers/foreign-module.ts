import { ZsModuleKind } from "../core/type-kind"
import { ZsModule, ZsModuleDef } from "./base-module"
import { ZsForeignImport } from "./foreign-import"

export interface ZsForeignModuleDef extends ZsModuleDef {
    readonly moduleName: ZsModuleKind.External
    readonly name: string
}

export class ZsForeignModule extends ZsModule<ZsForeignModuleDef> {
    readonly isZenesis = false
    static create(name: string): ZsForeignModule {
        return new ZsForeignModule({
            moduleName: ZsModuleKind.External,
            name: name
        })
    }

    get name() {
        return this.def.name
    }

    import<As extends object = any>(name: string): ZsForeignImport<As> {
        return ZsForeignImport.create(this, name)
    }
}
