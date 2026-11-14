import { ZsMemberKind } from "../core/member-kind.js"
import { ZsMemberNode, ZsStructural } from "../core/misc-node.js"
import type { getOverloadSignature, ZsOverloads } from "../core/types.js"
import type { ZOrderedIntersection } from "../utils/type-manipulation.js"
import { ZsDeclCallSignatures } from "./call-signatures.js"
import { ZsMemberDef } from "./common.js"

export interface ZsNewSignatureDef<Overloads extends ZsOverloads>
    extends ZsMemberDef {
    zsType: ZsMemberKind.ConstructSignature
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
            zsType: ZsMemberKind.ConstructSignature
        })
    }
}
