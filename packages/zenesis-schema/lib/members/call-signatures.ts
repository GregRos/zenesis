import { ZsMemberNode, ZsStructural } from "../core/misc-node"
import { ZsMemberKind } from "../core/member-kind"
import { ZsMemberDef, type MemberOwners } from "./common"
import { ZsFunctionLike, ZsMember } from "../utils/unions"
import type { output } from "zod"
import type { ZsMonoLike } from "../core/mono-type"

export interface ZsCallSignaturesDef<ZOverloads extends ZsFunctionLike>
    extends ZsMemberDef {
    memberType: ZsMemberKind.CallSignature
    overloads: ZOverloads[]
}

/**
 * Represents one or more call signatures in an interface or object type literal.
 */
export class ZsDeclCallSignatures<
    ZOverloads extends ZsFunctionLike = ZsFunctionLike
> extends ZsMemberNode<ZsCallSignaturesDef<ZOverloads>> {
    constructor(def: ZsCallSignaturesDef<ZOverloads>) {
        super(def)
        const arr = def.overloads
        if (arr.length === 0) {
            throw new Error("At least one overload is required.")
        }
    }

    static create<ZOverloads extends ZsFunctionLike>(
        owner: MemberOwners,
        overloads: () => Iterable<ZOverloads>
    ) {
        return new ZsDeclCallSignatures<ZOverloads>({
            memberType: ZsMemberKind.CallSignature,
            owner: owner,
            overloads: [...overloads()]
        })
    }
}
