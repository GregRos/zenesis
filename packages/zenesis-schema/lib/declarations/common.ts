import type { ZsDeclKind } from "../_new_2/declarations/kinds.js"

export interface ZsDeclarationDef {
    readonly id: number
    exported?: boolean
    zsType: ZsDeclKind
}
