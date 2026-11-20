import type { UnionToIntersection } from "../../utils/type-manipulation.js"
import { type $MemberShape, type ZsMemberShaped } from "../members/shared.js"

export type $MembersShape<Members extends ZsMemberShaped> = UnionToIntersection<
    $MemberShape<Members>
>
