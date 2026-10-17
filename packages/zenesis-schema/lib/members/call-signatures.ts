import { ZsStructural } from "../core/misc-node"
import { ZsMemberKind } from "../core/member-kind"
import { ZsMemberDef } from "./common"
import { ZsFunctionLike } from "../utils/unions"

export interface ZsCallSignaturesDef<ZOverloads extends ZsFunctionLike>
    extends ZsMemberDef {
    member: ZsMemberKind.ZsCallSignatures
    overloads: ZOverloads[]
}
export type UnionToIntersection<U> = (
    U extends any ? (x: U) => void : never
) extends (x: infer I) => void
    ? I
    : never

/**
 * Represents one or more call signatures in an interface or object type literal.
 */
export class ZsDeclCallSignatures<
    ZOverloads extends ZsFunctionLike = ZsFunctionLike
> extends ZsStructural<ZsCallSignaturesDef<ZOverloads>> {
    constructor(def: ZsCallSignaturesDef<ZOverloads>) {
        super(def)
        const arr = def.overloads
        if (arr.length === 0) {
            throw new Error("At least one overload is required.")
        }
    }

    static create<ZOverloads extends ZsFunctionLike>(
        overloads: () => Iterable<ZOverloads>
    ) {
        return new ZsDeclCallSignatures<ZOverloads>({
            member: ZsMemberKind.ZsCallSignatures,
            overloads: [...overloads()]
        })
    }
}
