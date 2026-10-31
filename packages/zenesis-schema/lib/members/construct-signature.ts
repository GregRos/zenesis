import { ZsMemberKind } from "../core/member-kind"
import { ZsMemberNode, ZsStructural } from "../core/misc-node"
import { ZsDeclCallSignatures } from "./call-signatures"
import { ZsMemberDef, type MemberOwners } from "./common"

export interface ZsNewSignatureDef<
    Owner extends MemberOwners = MemberOwners,
    Overloads extends ZsDeclCallSignatures = ZsDeclCallSignatures
> extends ZsMemberDef<Owner> {
    declType: ZsMemberKind.ConstructSignature
    overloads: Overloads
}

/**
 * Represents a construct signature declaration in an interface or object type literal.
 */
export class ZsDeclConstructSignature<
    Owner extends MemberOwners = MemberOwners,
    Overloads extends ZsDeclCallSignatures = ZsDeclCallSignatures
> extends ZsMemberNode<ZsNewSignatureDef<Owner, Overloads>> {
    static create<
        Owner extends MemberOwners = MemberOwners,
        ZOverloads extends ZsDeclCallSignatures = ZsDeclCallSignatures
    >(owner: Owner, params: ZOverloads) {
        return new ZsDeclConstructSignature({
            owner: owner,
            overloads: params,
            declType: ZsMemberKind.ConstructSignature
        })
    }
}
