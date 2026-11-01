import { ZsRefKind } from "../core/ref-kind"
import {
    ZsReferenceDef,
    ZsReferenceInput,
    createReference
} from "../core/reference"
import { ZsExportableTypeLike } from "../utils/unions"
import { ZsZenesisModule } from "./zenesis-module"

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
