import type { ZsDeclKind } from "../core/declaration-kind"
import type { ZsMemberKind } from "../core/member-kind"
import type { ZsTypeKind } from "../core/type-kind"
import type { Ref_SchemaDefOf, Ref_SchemaKind } from "../core/types"
import type { ZsClassLike, ZsClassTypeLike } from "../utils/unions"

export type Access = "public" | "protected" | "private"
export type MemberOwners = ZsClassTypeLike

export type ZsMemberHavingKind =
    | ZsDeclKind.Interface
    | ZsDeclKind.Class
    | ZsDeclKind.Enum

export interface ZsMemberDef<Kind extends ZsMemberKind = ZsMemberKind> {
    memberType: Kind
    ownerType: ZsMemberHavingKind
}

export type Ref_MemberOf<Kind extends ZsMemberKind = ZsMemberKind> = {
    def: ZsMemberDef<Kind>
}
