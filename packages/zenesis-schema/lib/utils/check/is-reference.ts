import { symVia, ZsRefKind } from "../../core/references.js"
import type { $ZsImportRef } from "../../modules/declaration-provider/create-import-reference.js"
import { ZsExternalImport } from "../../modules/external-module/external-import.js"
import { isInstanceOf } from "./helpers.js"

export const isZsExternalImport = isInstanceOf(ZsExternalImport)

export type ZsImport = ZsExternalImport | $ZsImportRef

export function isZsWorldImport(obj: any): obj is $ZsImportRef {
    return obj?.[symVia] === ZsRefKind.Import
}

export function is