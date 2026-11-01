import {
    ZsExportable,
    ZsFile,
    ZsExternalModule,
    ZsImport,
    ZsModuleScope,
    ZsZenesisModule,
    describeZenesisNode,
    zenesisError,
    ExportsRecord
} from "@zenesis/schema"

import { existsSync, mkdirSync, writeFileSync } from "fs"
import { join } from "path"
import { SourceFile } from "typescript/ast"

import { fromBlueprint } from "./generate"
import { ImportContext } from "./module"
import { createMetaProperty } from "typescript/ast/factory"
export interface ZsWorldDef {
    ctor: string
    name: string
}

export interface ZsWorldEmitConfig {
    outDir: string
}

import { API } from "typescript/sync"
import { tf } from "../utils/tf"

export class ZsWorld implements ZsWorldDef {
    readonly ctor: string
    readonly name: string
    private readonly _api: API
    private _files: ZsFile[] = []
    private _imports: ZsExternalModule[] = []
    static create(name: string) {
        return new ZsWorld({
            ctor: "Custom",
            name
        })
    }
    constructor(def: ZsWorldDef) {
        this.ctor = def.ctor
        this.name = def.name
        this._api = new API({})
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
        this._files.push(file as any)
        return file.proxy
    }

    private _generate() {
        let foreignModules = new Set<ZsExternalModule>()
        let zenesisModules = new Set<ZsZenesisModule>()
        const ctx = new ImportContext((node: ZsImport) => {
            const origin = node.origin
            if (origin instanceof ZsExternalModule) {
                foreignModules.add(origin)
                return origin.name
            } else if (origin instanceof ZsZenesisModule) {
                zenesisModules.add(origin)
                return `./${origin.name}`
            } else {
                throw zenesisError({
                    code: "import/invalid-origin",
                    message: `Import ${node.name} has an invalid origin type: ${describeZenesisNode(node)}`
                })
            }
        })
        let files = new Map<string, SourceFile>()
        for (const file of this._files) {
            const blueprint = ctx.generateModule(file.body)
            const sourceFile = fromBlueprint(blueprint)
            files.set(file.name, sourceFile)
        }
        return Array.from(files.entries())
    }

    emitSync(config: ZsWorldEmitConfig) {
        const outDir = config.outDir
        console.log("emitting world", this.name)

        if (!existsSync(outDir)) {
            mkdirSync(outDir)
        }

        for (const [fileName, sourceFile] of this._generate()) {
            console.log(`writing ${fileName}.ts`)
            writeFileSync(
                join(outDir, `${fileName}.ts`),
                this._api.printer.printFile(sourceFile)
            )
        }
    }
}
