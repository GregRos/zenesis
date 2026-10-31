import type { ZsMemberKind } from "../core/member-kind"
import type { ZsTypeKind } from "../core/type-kind"
import type { SchemaOf } from "../core/types"
import type { ZsClassLike } from "../utils/unions"

export type Access = "public" | "protected" | "private"
export type MemberOwners = SchemaOf<ZsTypeKind.ZsClass | ZsTypeKind.ZsInterface>

export interface ZsMemberDef<Owner extends MemberOwners = MemberOwners> {
    member: ZsMemberKind
    owner: Owner
}
