import {
    ZsExternalModule,
    ZsFileContents,
    ZsWorld,
    ZsZenesisModule,
    describeZenesisNode,
    zenesisError
} from "@zenesis/schema"
import { mkdirSync, writeFileSync } from "fs"
import { dirname, relative, resolve, sep } from "path"
import { API } from "@typescript/native/sync"
import { fromBlueprint } from "./generate.js"
import { TsModuleContext } from "./module.js"

export interface TsEmitterOptions {
    root: string
}

export class TsEmitter {
    constructor(readonly options: TsEmitterOptions) {}

    _emitFile(file: ZsFileContents): void {
        const filePath = resolve(this.options.root, `${file.name}.ts`)
        const context = new TsModuleContext(node => {
            const origin = node.origin
            if (origin instanceof ZsExternalModule) {
                return origin.name
            }
            if (origin instanceof ZsZenesisModule) {
                const path = relative(
                    dirname(filePath),
                    resolve(this.options.root, `${origin.name}.js`)
                )
                    .split(sep)
                    .join("/")
                return path.startsWith(".") ? path : `./${path}`
            }
            throw zenesisError({
                code: "import/invalid-origin",
                message: `Import ${node.name} has an invalid origin type: ${describeZenesisNode(node)}`
            })
        })
        const source = fromBlueprint(
            context.generateModule(file.body),
            filePath
        )
        const api = new API({})
        try {
            const text = api.printer.printFile(source)
            mkdirSync(dirname(filePath), { recursive: true })
            console.log(`writing ${file.name}.ts`)
            writeFileSync(filePath, text)
        } finally {
            api.close()
        }
    }

    _emitWorld(world: ZsWorld): void {
        console.log("emitting world", world.name)
        for (const file of world.files) {
            this._emitFile(file)
        }
    }
}
