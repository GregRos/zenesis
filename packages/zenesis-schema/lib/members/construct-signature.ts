import type { output } from "zod"
import { ZsMemberKind } from "../_new_2/members/kinds.js"
import { declarationIds } from "../core/id-provider.js"
import { ZsMemberNode, ZsStructural } from "../core/misc-node.js"
import type { $OverloadSignature, ZsOverloads } from "../core/types.js"
import type { OrderedIntersection } from "../utils/type-manipulation.js"
import { ZsCall } from "./call-signatures.js"
import { ZsMemberDef } from "./common.js"
import type { ZsMonoLike } from "../core/mono-type.js"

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
    [K in keyof ZOverloads]: getConstructSignatureType<output<ZOverloads[K]>>
}
export type getOverloadedConstructSignature<ZOverloads extends ZsOverloads> =
    OrderedIntersection<mapConstructSignatures<ZOverloads>>

/**
 * Represents a construct signature declaration in an interface or object type literal.
 */
export class ZsConstruct<
    ZOverloads extends ZsOverloads = ZsOverloads
> extends ZsMemberNode<
    getOverloadedConstructSignature<ZOverloads>,
    ZsNewSignatureDef<ZOverloads>
> {
    static create<const ZOverloads extends ZsOverloads = ZsOverloads>(
        params: ZOverloads
    ) {
        return new ZsConstruct({
            overloads: params,
            zsType: ZsMemberKind.ConstructSignature
        })
    }
}
