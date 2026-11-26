import { __ZENESIS_IMPORT__ } from "../../symbols.js"
import type { $ZsImportRef } from "../../modules/declaration-provider/create-import-reference.js"
import { ZsExternalImport } from "../../modules/external-module/external-import.js"
import { isInstanceOf } from "./helpers.js"

export const isZsExternalImport = isInstanceOf(ZsExternalImport)

export function isZsWorldImport(obj: any): obj is $ZsImportRef {
    return obj?.[__ZENESIS_IMPORT__] === true
}
export type ZsAnyImport = ZsExternalImport | $ZsImportRef

export function isAnyImport(obj: any): obj is ZsAnyImport {
    return isZsWorldImport(obj) || isZsExternalImport(obj)
}
