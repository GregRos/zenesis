import type { __INTERNAL__ } from "../../symbols.js"
import { ZsMemberKind } from "../kinds.js"
import type { $OverloadSignature, ZsOverloads } from "../shared.js"
import { ZsOwnedStruct } from "../../core/bases/struct/struct.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct/struct.js"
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
