import type { UnionToIntersection } from "../../../utils/type-manipulation.js"
import { type $MemberShape, type ZsMemberShaped } from "../../members/shared.js"
import type { ZsIndexer } from "../../members/indexer/indexer.js"
import type { ZsMethod } from "../../members/method/method.js"
import type { ZsProperty } from "../../members/property/property.js"
import type { ZsOwner } from "../../core/owners/owner.js"

export interface RegisteredMember {
    readonly def: {
        readonly zsType: string
        readonly name?: string
        readonly owner: ZsOwner
    }
}

type SchemaMember = ZsProperty | ZsMethod<string> | ZsIndexer

export function isMemberKind<Kind extends SchemaMember["def"]["zsType"]>(
    member: ZsMemberShaped,
    kind: Kind
): member is ZsMemberShaped & Extract<SchemaMember, { def: { zsType: Kind } }> {
    return (
        "def" in member &&
        typeof member.def === "object" &&
        member.def !== null &&
        "zsType" in member.def &&
        member.def.zsType === kind
    )
}

export type $BodyShape<Members extends ZsMemberShaped> = UnionToIntersection<
    $MemberShape<Members>
>
