import { $ZsImportRef } from "../../containers/zenesis-import.js"
import { ZsRefKind } from "../../_new_2/core/references.js"
import { symVia } from "../../core/reference.js"
import { ZsGenericSelfref } from "../../declarations/generic-selfref.js"
import { ZsTypeSelfref } from "../../declarations/selfref.js"
import { ZsGeneric } from "../../generics/generic.js"
import { ZsInstantiation } from "../../generics/instantiation.js"
import { ZsExportableTypeLike, ZsModuleDeclarableType } from "../unions.js"

export function isImport<Target extends ZsExportableTypeLike>(
    obj: any,
    isRefTarget?: (x: ZsExportableTypeLike) => x is Target
): obj is $ZsImportRef<Target> {
    return obj[symVia] === ZsRefKind.Import
}

export function isSelfref<Target extends ZsModuleDeclarableType>(
    obj: any
): obj is ZsTypeSelfref {
    return obj[symVia] === ZsRefKind.SelfRef
}

export function isInstantiation(obj: unknown): obj is ZsInstantiation {
    return obj instanceof ZsInstantiation
}
