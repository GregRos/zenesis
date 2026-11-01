import { ZsModuleKind } from "../core/type-kind"
import type { ZsModuleDef } from "./base-module"
import { ZsExportable } from "../utils/unions"
import { ZsModuleBody } from "./module-body"
import { ModuleScopedFactory, ZsModuleScope } from "./module-builder"
import { ZsZenesisModule } from "./zenesis-module"

export interface ZsFileDef<Exports extends ZsExportable>
    extends ZsModuleDef<ZsModuleKind.File> {
    readonly name: string
    readonly body: ZsModuleBody<Exports>
}

export class ZsFile<
    Exports extends ZsExportable = ZsExportable
> extends ZsZenesisModule<ZsFileDef<Exports>> {
    get body() {
        return this.def.body
    }

    static create<Exports extends ZsExportable>(
        name: string,
        body: ZsModuleScope<Exports>
    ): ZsFile<Exports> {
        const factory = new ModuleScopedFactory()
        return new ZsFile({
            moduleType: ZsModuleKind.File,
            name,
            body: ZsModuleBody.create(body.bind(factory))
        })
    }

    get proxy() {
        return this.def.body.proxy(this)
    }
}
