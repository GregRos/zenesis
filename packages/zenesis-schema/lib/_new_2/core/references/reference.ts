import type { ZsRefKind } from "../../../core/ref-kind.js"

export const symVia = Symbol("via")

export interface ZsReferenceDef<Referenced> {
    readonly via: ZsRefKind
    readonly name: string
    readonly text: string
    readonly isResolved: boolean
    deref(): Referenced
}

export type ZsRefInput<Ref extends ZsReferenceDef<unknown>> = Omit<Ref, "via" | "isResolved">
