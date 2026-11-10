import type { ZsDeclKind } from "../core/declaration-kind"
import type { ZsExportableTypeDef } from "../core/types"

export interface ZsDeclarationDef extends ZsExportableTypeDef {
    type: ZsDeclKind
}
