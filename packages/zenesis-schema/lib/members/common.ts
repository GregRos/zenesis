import type { ZsMemberKind } from "../core/member-kind"

export type Access = "public" | "protected" | "private"
export interface ZsMemberDef {
    member: ZsMemberKind
}
