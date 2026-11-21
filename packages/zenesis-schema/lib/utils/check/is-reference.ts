import { symVia, ZsRefKind } from "../../core/references.js"
import { _ZsInstantiation } from "../../expressions/instantiation.js"
import type { $ZsImportRef } from "../../modules/declaration-provider/create-import-reference.js"

export function isImport(obj: any): obj is $ZsImportRef {
    return obj?.[symVia] === ZsRefKind.Import
}
