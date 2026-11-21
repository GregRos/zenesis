import type { output } from "zod"
import { ZsMemberKind } from "../../../core/member-kind.js"
import type { ZsOverloads } from "../../../core/types.js"
import type { OrderedIntersection } from "../../../utils/type-manipulation.js"
import { ZsOwnedStruct } from "../../core/owners/owned-nodes.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct.js"
import type { __INTERNAL__ } from "../shared.js"
import { ZsConstructBuilder, type ZsConstructAttrs } from "./builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"

type getConstructSignatureType<F> = F extends (...args: infer Args) => infer R
    ? { new (...args: Args): R }
    : never
type mapConstructSignatures<Overloads extends ZsOverloads> = {
    [K in keyof Overloads]: getConstructSignatureType<output<Overloads[K]>>
}
export type $ConstructSignature<Overloads extends ZsOverloads> =
    OrderedIntersection<mapConstructSignatures<Overloads>>

export interface ZsConstructDef<Overloads extends ZsOverloads = ZsOverloads>
    extends ZsOwnedStructDef,
        ZsConstructAttrs<Overloads> {
    zsType: ZsMemberKind.ConstructSignature
}

export class ZsConstruct<
    Overloads extends ZsOverloads = ZsOverloads
> extends ZsOwnedStruct<ZsConstructDef<Overloads>> {
    declare [__INTERNAL__]: { memberShape: $ConstructSignature<Overloads> }

    static create<const Overloads extends ZsOverloads>(
        overloads: Overloads,
        owner?: ZsOwner
    ) {
        return new ZsConstructBuilder<Overloads>({ overloads }, { owner })
    }
}
