import type { ZsFileContents, ZsWorld } from "@zenesis/schema"
import {
    TsSourceBuilder,
    type TsSourceBuilderOptions
} from "./ts-source-builder.js"
import { TsSourcePrinter } from "./ts-source-printer.js"

export type TsEmitterOptions = TsSourceBuilderOptions

export class TsEmitter {
    private readonly _builder: TsSourceBuilder
    private readonly _printer = new TsSourcePrinter()

    constructor(readonly options: TsEmitterOptions) {
        this._builder = new TsSourceBuilder(options)
    }

    _generateFile(file: ZsFileContents): void {
        this._printer._printFile(this._builder._buildSourceFile(file))
    }

    _generateWorld(world: ZsWorld): void {
        console.log("emitting world", world.name)
        for (const file of world.files) {
            this._generateFile(file)
        }
    }
}
