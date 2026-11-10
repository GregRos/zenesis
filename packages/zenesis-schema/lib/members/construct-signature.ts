import { ZsMemberKind } from "../core/member-kind"
import { ZsMemberNode, ZsStructural } from "../core/misc-node"
import type { getOverloadSignature, ZsOverloads } from "../core/types"
import type { ZOrderedIntersection } from "../utils/type-manipulation"
import { ZsDeclCallSignatures } from "./call-signatures"
import { ZsMemberDef } from "./common"

export interface ZsNewSignatureDef<Overloads extends ZsOverloads>
    extends ZsMemberDef {
    type: ZsMemberKind.ConstructSignature
    overloads: Overloads
}
export type getConstructSignatureType<F> = F extends (
    ...args: infer Args
) => infer R
    ? {
          new (...args: Args): R
      }
    : never

export type mapConstructSignatures<ZOverloads extends ZsOverloads> = {
    [K in keyof ZOverloads]: getConstructSignatureType<ZOverloads[K]>
}
export type getOverloadedConstructSignature<ZOverloads extends ZsOverloads> =
    ZOrderedIntersection<mapConstructSignatures<ZOverloads>>

/**
 * Represents a construct signature declaration in an interface or object type literal.
 */
export class ZsDeclConstructSignature<
    ZOverloads extends ZsOverloads = ZsOverloads
> extends ZsMemberNode<
    getOverloadedConstructSignature<ZOverloads>,
    ZsNewSignatureDef<ZOverloads>
> {
    static create<ZOverloads extends ZsOverloads = ZsOverloads>(
        params: ZOverloads
    ) {
        return new ZsDeclConstructSignature({
            overloads: params,
            type: ZsMemberKind.ConstructSignature
        })
    }
}
