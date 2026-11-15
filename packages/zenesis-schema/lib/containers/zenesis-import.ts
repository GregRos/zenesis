import { ZsRefKind } from "../core/ref-kind.js"
import {
    ZsReferenceDef,
    ZsRefInput,
    createReference
} from "../core/reference.js"
import { ZsExportableTypeLike } from "../utils/unions.js"
import type { ZsModule } from "./base-module.js"

export interface ZsImportRefDef<ZType extends ZsExportableTypeLike>
    extends ZsReferenceDef<ZType> {
    readonly via: ZsRefKind.Import
    readonly origin: ZsModule
}

export type $ZsImportRef<
    ZType extends ZsExportableTypeLike = ZsExportableTypeLike
> = ZType & ZsImportRefDef<ZType>

export function createImportReference<ZType extends ZsExportableTypeLike>(
    importInfo: ZsRefInput<ZsImportRefDef<ZType>>
): $ZsImportRef<ZType> {
    return createReference(ZsRefKind.Import, importInfo)
}
