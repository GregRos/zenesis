import type { UnionToIntersection } from "../../utils/type-manipulation.js"
import { type $MemberShape, type ZsMemberShaped } from "../members/shared.js"
import type { ZsOwnedStructDef } from "../core/bases/struct.js"
import type { ZsTypeVar } from "../../generics/type-var.js"
import type { ZsMonoLike } from "../../core/mono-type.js"
import type { __INTERNAL__ } from "../core/bases/struct.js"

export { __INTERNAL__ } from "../core/bases/struct.js"
export interface ZsClassShaped {
    [__INTERNAL__]: { classShape: any }
}
export type $ClassShape<T extends ZsClassShaped> =
    T[typeof __INTERNAL__]["classShape"]

export interface ZsDeclarationDef extends ZsOwnedStructDef {
    exported?: boolean
}

export type $MembersShape<Members extends ZsMemberShaped> = UnionToIntersection<
    $MemberShape<Members>
>
export type $TypeArgs<Vars extends ZsTypeVar[]> = {
    [K in keyof Vars]: Vars[K]["extends"]
}
