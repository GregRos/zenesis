import { ZsMemberKind } from "../../../core/member-kind.js"
import type { $OverloadSignature, ZsOverloads } from "../../../core/types.js"
import { ZsOwnedStruct } from "../../core/owners/owned-nodes.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct.js"
import type { __INTERNAL__ } from "../shared.js"
import { ZsCallBuilder, type ZsCallAttrs } from "./builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"

export interface ZsCallDef<Overloads extends ZsOverloads = ZsOverloads>
    extends ZsOwnedStructDef,
        ZsCallAttrs<Overloads> {
    zsType: ZsMemberKind.CallSignature
}

export class ZsCall<
    Overloads extends ZsOverloads = ZsOverloads
> extends ZsOwnedStruct<ZsCallDef<Overloads>> {
    declare [__INTERNAL__]: { memberShape: $OverloadSignature<Overloads> }

    static create<const Overloads extends ZsOverloads>(
        overloads: Overloads,
        owner?: ZsOwner
    ) {
        return new ZsCallBuilder<Overloads>({ overloads }, { owner })
    }
}
