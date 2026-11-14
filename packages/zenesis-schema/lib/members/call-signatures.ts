import { ZsMemberNode, ZsStructural } from "../core/misc-node.js"
import { declarationIds } from "../core/id-provider.js"
import { ZsMemberKind } from "../core/member-kind.js"
import { ZsMemberDef } from "./common.js"
import { ZsFunctionLike, ZsMember } from "../utils/unions.js"
import type { output } from "zod"
import type { getOverloadSignature } from "../core/types.js"

export interface ZsCallSignaturesDef<ZOverloads extends ZsFunctionLike[]>
    extends ZsMemberDef {
    zsType: ZsMemberKind.CallSignature
    overloads: ZOverloads
}

/**
 * Represents one or more call signatures in an interface or object type literal.
 */
export class ZsCall<
    ZOverloads extends ZsFunctionLike[] = ZsFunctionLike[]
> extends ZsMemberNode<
    getOverloadSignature<ZOverloads>,
    ZsCallSignaturesDef<ZOverloads>
> {
    constructor(def: ZsCallSignaturesDef<ZOverloads>) {
        super(def)
        const arr = def.overloads
        if (arr.length === 0) {
            throw new Error("At least one overload is required.")
        }
    }

    static create<ZOverloads extends ZsFunctionLike[]>(overloads: ZOverloads) {
        return new ZsCall<ZOverloads>({
            zsType: ZsMemberKind.CallSignature,
            overloads: overloads
        })
    }
}
