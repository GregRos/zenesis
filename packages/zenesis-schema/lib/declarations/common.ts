import type { ZsDeclKind } from "../core/declaration-kind.js"

export interface ZsDeclarationDef {
    readonly id: number
    exported?: boolean
    zsType: ZsDeclKind
}
