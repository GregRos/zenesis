import type { $Has_MemberShape, $Get_MemberShape } from "../../core/constraints.js"
import type { UnionToIntersection } from "../../utils/type-tools.js"
import type { ZsIndexer } from "../../members/indexer/indexer.js"
import type { ZsMethod } from "../../members/method/method.js"
import type { ZsProperty } from "../../members/property/property.js"
import type { ZsOwner } from "../../core/owners/owner.js"

export interface RegisteredMember {
    readonly def: {
        id: string
        readonly zsType: string
        readonly name?: string
        readonly owner: ZsOwner
    }
}

type SchemaMember = ZsProperty | ZsMethod<string> | ZsIndexer

export function isMemberKind<Kind extends SchemaMember["def"]["zsType"]>(
    member: $Has_MemberShape,
    kind: Kind
): member is $Has_MemberShape & Extract<SchemaMember, { def: { zsType: Kind } }> {
    return (
        "def" in member &&
        typeof member.def === "object" &&
        member.def !== null &&
        "zsType" in member.def &&
        member.def.zsType === kind
    )
}

export type $BodyShape<Members extends $Has_MemberShape> = UnionToIntersection<
    $Get_MemberShape<Members>
>
