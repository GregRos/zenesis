import { ZsExportable } from "../utils/unions.js"
import { ZsFile, ZsFileContents } from "./file.js"
import { ZsExternalModule } from "./foreign-module.js"
import { ExportsRecord } from "./module-body.js"
import { ZsModuleScope } from "./module-builder.js"

export interface ZsWorldDef {
    ctor: string
    name: string
}

export class ZsWorld implements ZsWorldDef {
    readonly ctor: string
    readonly name: string
    private readonly _files: ZsFileContents[] = []
    private readonly _imports: ZsExternalModule[] = []
    static create(name: string) {
        return new ZsWorld({
            ctor: "Custom",
            name
        })
    }
    constructor(def: ZsWorldDef) {
        this.ctor = def.ctor
        this.name = def.name
    }

    get files(): readonly ZsFileContents[] {
        return this._files
    }

    get imports(): readonly ZsExternalModule[] {
        return this._imports
    }

    Import<As>(path: string) {
        const imp = ZsExternalModule.create(path)
        this._imports.push(imp)
        return imp
    }
    File<Exports extends ZsExportable>(
        name: string,
        body: ZsModuleScope<Exports>
    ): ExportsRecord<Exports> {
        const file = ZsFile.create(name, body)
        this._files.push(file)
        return file.proxy
    }
}
