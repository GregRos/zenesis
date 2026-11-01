import { ZsImportedReference } from "../../containers/zenesis-import"
import { ZsRefKind } from "../../core/ref-kind"
import { symVia } from "../../core/reference"
import { ZsGenericSelfref } from "../../declarations/generic-selfref"
import { ZsTypeSelfref } from "../../declarations/selfref"
import { ZsGeneric } from "../../generics/generic"
import { ZsExportableTypeLike, ZsModuleDeclarableType } from "../unions"

export function isImport<Target extends ZsExportableTypeLike>(
    obj: any,
    isRefTarget?: (x: ZsExportableTypeLike) => x is Target
): obj is ZsImportedReference<Target> {
    return obj[symVia] === ZsRefKind.Import
}

export function isSelfref<Target extends ZsModuleDeclarableType>(
    obj: any
): obj is ZsTypeSelfref {
    return obj[symVia] === ZsRefKind.SelfRef
}

export function isGenericSelfref<Generic extends ZsGeneric>(
    obj: any,
    isRefTarget?: (x: ZsGeneric) => x is ZsGeneric
): obj is ZsGenericSelfref {
    return obj[symVia] === ZsRefKind.GenericSelfRef
}

export function isInstantiation<Imported extends ZsExportableTypeLike>(
    obj: any,
    isRefTarget?: (x: ZsExportableTypeLike) => x is Imported
): obj is ZsImportedReference {
    return obj[symVia] === ZsRefKind.Instantiation
}
