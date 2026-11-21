import type { ZsRefKind, ZsReferenceDef, ZsRefInput } from "../_new_2/core/references.js"
import { createImportReference as createNewImportReference } from "../_new_2/modules/declaration-provider/create-import-reference.js"
import type { ZsExportableTypeLike } from "../utils/unions.js"
import type { ZsModule } from "./base-module.js"

export interface ZsImportRefDef<ZType extends ZsExportableTypeLike> extends ZsReferenceDef<ZType> {
    readonly via: ZsRefKind.Import
    readonly origin: ZsModule
}

export type $ZsImportRef<ZType extends ZsExportableTypeLike = ZsExportableTypeLike> = ZType &
    ZsImportRefDef<ZType>

export const createImportReference = createNewImportReference as <
    ZType extends ZsExportableTypeLike
>(importInfo: ZsRefInput<ZsImportRefDef<ZType>>) => $ZsImportRef<ZType>
