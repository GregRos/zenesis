import type { $Has_DeclarationShape, $ZsNodeWithKind } from "../../core/constraints.js"
import type { ZsModuleKind } from "../kinds.js"
import {
    createReference,
    ZsRefKind,
    type ZsReferenceDef,
    type ZsRefInput
} from "../../core/references.js"

export interface ZsImportRefDef<ZType extends $Has_DeclarationShape> extends ZsReferenceDef<ZType> {
    readonly via: ZsRefKind.Import
    readonly origin: $ZsNodeWithKind<ZsModuleKind>
}

export type $ZsImportRef<ZType extends $Has_DeclarationShape = $Has_DeclarationShape> = ZType &
    ZsImportRefDef<ZType>

export function createImportReference<ZType extends $Has_DeclarationShape>(
    importInfo: ZsRefInput<ZsImportRefDef<ZType>>
): $ZsImportRef<ZType> {
    return createReference(ZsRefKind.Import, importInfo)
}
