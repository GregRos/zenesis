import type { UnionToIntersection } from "../utils/type-tools.js"
import type { $Get_MemberShape, $Has_MemberShape } from "../core/bases/constraints.js"
import type { ZsOwnedStructDef } from "../core/bases/struct/struct.js"
import type { ZsTypeVar } from "../core/generics/type-var.js"

export interface ZsDeclarationDef extends ZsOwnedStructDef {
    exported?: boolean
}

export type $MembersShape<Members extends $Has_MemberShape> = UnionToIntersection<
    $Get_MemberShape<Members>
>
export type $TypeArgs<Vars extends ZsTypeVar[]> = {
    [K in keyof Vars]: Vars[K]["extends"]
}
