import type { ZsDeclKind } from "../core/declaration-kind.js"
import type { ZsExportableTypeDef } from "../core/types.js"

export interface ZsDeclarationDef extends ZsExportableTypeDef {
    type: ZsDeclKind
}
