import { ZsRefKind } from "../core/ref-kind.js"
import {
    ZsReferenceDef,
    ZsReferenceInput,
    createReference
} from "../core/reference.js"
import { ZsExportableTypeLike } from "../utils/unions.js"
import { ZsZenesisModule } from "./zenesis-module.js"

export interface ZsImportedReferenceDef<ZType extends ZsExportableTypeLike>
    extends ZsReferenceDef<ZType> {
    readonly via: ZsRefKind.Import
    readonly origin: ZsZenesisModule
}

export type ZsImportedReference<
    ZType extends ZsExportableTypeLike = ZsExportableTypeLike
> = ZType & ZsImportedReferenceDef<ZType>

export function createImportReference<ZType extends ZsExportableTypeLike>(
    importInfo: ZsReferenceInput<ZsImportedReferenceDef<ZType>>
): ZsImportedReference<ZType> {
    return createReference(ZsRefKind.Import, importInfo)
}
