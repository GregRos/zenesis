import { __ZENESIS_IMPORT__ } from "../../core/symbols.js"
import type { $ZsImportRef } from "../../modules/body/create-import-reference.js"
import { ZsExternalImport } from "../../modules/external-module/external-import.js"
import { ZsAmbient } from "../../modules/ambient/ambient.js"
import { isInstanceOf } from "./helpers.js"

export const isZsExternalImport = isInstanceOf(ZsExternalImport)

export const isZsAmbient = isInstanceOf(ZsAmbient)

export function isZsWorldImport(obj: any): obj is $ZsImportRef {
    return obj?.[__ZENESIS_IMPORT__] === true
}
export type ZsAnyImport = ZsExternalImport | $ZsImportRef

export function isAnyImport(obj: any): obj is ZsAnyImport {
    return isZsWorldImport(obj) || isZsExternalImport(obj)
}
