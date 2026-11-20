import type { UnionToIntersection } from "../../utils/type-manipulation.js"
import { type $MemberShape, type ZsMemberShaped } from "../members/shared.js"
import type { ZsOwnedStructDef } from "../bases/struct.js"
import type { ZsTypeVar } from "../../generics/type-var.js"

export const CLASS_SHAPE = Symbol("__CLASS_SHAPE__")
export interface ZsClassShaped {
    [CLASS_SHAPE]: any
}
export type $ClassShape<T extends ZsClassShaped> = T[typeof CLASS_SHAPE]

export interface ZsDeclarationDef extends ZsOwnedStructDef {
    exported?: boolean
}

export type $MembersShape<Members extends ZsMemberShaped> = UnionToIntersection<
    $MemberShape<Members>
>
export type $TypeArgs<Vars extends ZsTypeVar[]> = {
    [K in keyof Vars]: Vars[K]["extends"]
}
