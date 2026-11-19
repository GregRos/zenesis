import { ZsModuleKind } from "../core/type-kind.js"
import { ZsModule, type ZsModuleDef } from "./base-module.js"
import { ZsExportable } from "../utils/unions.js"
import { ZsModuleBody } from "./module-body.js"
import { ModuleScopedFactory, ZsModuleScope } from "./module-builder.js"

export interface ZsFileDef<Exports extends ZsExportable>
    extends ZsModuleDef<ZsModuleKind.File> {
    readonly name: string
    readonly body: ZsModuleBody<Exports>
}

export interface ZsFileContents {
    readonly name: string
    readonly body: Iterable<ZsExportable>
}

export class ZsFile<Exports extends ZsExportable = ZsExportable>
    extends ZsModule<ZsFileDef<Exports>>
    implements ZsFileContents
{
    get body() {
        return this.def.body
    }

    static create<Exports extends ZsExportable>(
        name: string,
        body: ZsModuleScope<Exports>
    ): ZsFile<Exports> {
        return new ZsFile({
            zsType: ZsModuleKind.File,
            name,
            body: ZsModuleBody.create(body)
        })
    }

    get proxy() {
        return this.def.body.proxy(this)
    }
}

ZsFile.create().