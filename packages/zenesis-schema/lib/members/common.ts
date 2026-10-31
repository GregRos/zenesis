import type { ZsMemberKind } from "../core/member-kind"
import type { ZsTypeKind } from "../core/type-kind"
import type { Ref_SchemaDefOf, Ref_SchemaKind } from "../core/types"
import type { ZsClassLike, ZsClassTypeLike } from "../utils/unions"

export type Access = "public" | "protected" | "private"
export type MemberOwners = ZsClassTypeLike

export interface ZsMemberDef<Owner = any> {
    declType: ZsMemberKind
    owner: Owner
}
