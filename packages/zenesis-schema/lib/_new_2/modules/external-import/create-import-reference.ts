import { ZsRefKind } from "../../../core/ref-kind.js"
import type { ZsModule } from "../../../containers/base-module.js"
import type { ZsExportableTypeLike } from "../../../utils/unions.js"
import type { ZsReferenceDef, ZsRefInput } from "../../core/references/reference.js"
import { createReference } from "../../core/references/create-reference.js"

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
