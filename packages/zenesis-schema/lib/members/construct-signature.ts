import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { ZsDeclCallSignatures } from "./call-signatures"
import { ZsMemberDef } from "./common"

export interface ZsNewSignatureDef<Overloads extends ZsDeclCallSignatures>
    extends ZsMemberDef {
    member: ZsMemberKind.ZsConstructSignature
    overloads: Overloads
}

/**
 * Represents a construct signature declaration in an interface or object type literal.
 */
export class ZsDeclConstructSignature<
    Overloads extends ZsDeclCallSignatures = ZsDeclCallSignatures
> extends ZsStructural<ZsNewSignatureDef<Overloads>> {
    static create<ZOverloads extends ZsDeclCallSignatures>(params: ZOverloads) {
        return new ZsDeclConstructSignature({
            overloads: params,
            member: ZsMemberKind.ZsConstructSignature
        })
    }
}
