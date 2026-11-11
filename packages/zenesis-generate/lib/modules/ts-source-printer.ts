import type { SourceFile } from "@typescript/native/ast"
import { API } from "@typescript/native/sync"
import { mkdirSync, writeFileSync } from "fs"
import { dirname } from "path"

export class TsSourcePrinter {
    _printFile(source: SourceFile): void {
        const api = new API({})
        try {
            const text = api.printer.printFile(source)
            mkdirSync(dirname(source.fileName), { recursive: true })
            console.log(`writing ${source.fileName}`)
            writeFileSync(source.fileName, text)
        } finally {
            api.close()
        }
    }
}
