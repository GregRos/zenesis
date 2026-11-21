import type { ZsDeclKind } from "./kinds.js"

export interface ZsDeclarationDef {
    readonly id: number
    exported?: boolean
    zsType: ZsDeclKind
}
