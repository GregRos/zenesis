import { ZsRefKind } from "../../../core/references.js"
import type { ZsModule } from "../../../containers/base-module.js"
import type { ZsExportableTypeLike } from "../../../utils/unions.js"
import { createReference, type ZsReferenceDef, type ZsRefInput } from "../../core/references.js"

export interface ZsImportRefDef<ZType extends ZsExportableTypeLike> extends ZsReferenceDef<ZType> {
    readonly via: ZsRefKind.Import
    readonly origin: ZsModule
}

export type $ZsImportRef<ZType extends ZsExportableTypeLike = ZsExportableTypeLike> = ZType &
    ZsImportRefDef<ZType>

export function createImportReference<ZType extends ZsExportableTypeLike>(
    importInfo: ZsRefInput<ZsImportRefDef<ZType>>
): $ZsImportRef<ZType> {
    return createReference(ZsRefKind.Import, importInfo)
}
