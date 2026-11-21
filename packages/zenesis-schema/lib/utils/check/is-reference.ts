import { symVia, ZsRefKind } from "../../core/references.js"
import { _ZsInstantiation } from "../../declarations/generics/instantiation.js"
import type { $ZsImportRef } from "../../modules/declaration-provider/create-import-reference.js"

export function isImport(obj: any): obj is $ZsImportRef {
    return obj?.[symVia] === ZsRefKind.Import
}

export function isSelfref(obj: any): boolean {
    return obj?.[symVia] === ZsRefKind.SelfRef
}

export function isInstantiation(obj: unknown): obj is _ZsInstantiation {
    return obj instanceof _ZsInstantiation
}