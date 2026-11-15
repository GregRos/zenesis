import type { ZsMonoLike } from "../core/mono-type.js"
import { ZsModuleKind } from "../core/type-kind.js"
import { ZsModule, ZsModuleDef } from "./base-module.js"
import { ZsExternalImport } from "./foreign-import.js"

export interface ZsExternalModuleDef
    extends ZsModuleDef<ZsModuleKind.External> {
    readonly name: string
}

export class ZsExternalModule<
    Types extends Record<keyof Types, any> = Record<string, any>
> extends ZsModule<ZsExternalModuleDef> {
    static create<
        Types extends Record<keyof Types, any> = Record<string, ZsMonoLike>
    >(name: string): ZsExternalModule<Types> {
        return new ZsExternalModule({
            type: ZsModuleKind.External,
            name: name
        })
    }

    get name() {
        return this.def.name
    }

    import<
        Name extends string,
        As = Name extends keyof Types ? Types[Name] : any
    >(name: Name): ZsExternalImport<As> {
        return ZsExternalImport.create(this, name)
    }
}
