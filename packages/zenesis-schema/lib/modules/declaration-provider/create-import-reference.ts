import type { $ZsNodeWithKind } from "../../core/constraints.js"
import type { ZsModuleKind } from "../kinds.js"
import type { ZsDeclarationLike } from "./declaration-provider.js"
import {
    createReference,
    ZsRefKind,
    type ZsReferenceDef,
    type ZsRefInput
} from "../../core/references.js"

export interface ZsImportRefDef<ZType extends ZsDeclarationLike> extends ZsReferenceDef<ZType> {
    readonly via: ZsRefKind.Import
    readonly origin: $ZsNodeWithKind<ZsModuleKind>
}

export type $ZsImportRef<ZType extends ZsDeclarationLike = ZsDeclarationLike> = ZType &
    ZsImportRefDef<ZType>

export function createImportReference<ZType extends ZsDeclarationLike>(
    importInfo: ZsRefInput<ZsImportRefDef<ZType>>
): $ZsImportRef<ZType> {
    return createReference(ZsRefKind.Import, importInfo)
}
