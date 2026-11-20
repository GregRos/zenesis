import { ZsMemberKind } from "../../../core/member-kind.js"
import type { $OverloadSignature, ZsOverloads } from "../../../core/types.js"
import { ZsOwnedStruct } from "../../owners/owned-nodes.js"
import type { ZsOwnedStructDef } from "../../bases/struct.js"
import { MEMBER_SHAPE } from "../shared.js"
import type { ZsCallAttrs } from "./builder.js"

export interface ZsCallDef<Overloads extends ZsOverloads = ZsOverloads>
    extends ZsOwnedStructDef,
        ZsCallAttrs<Overloads> {
    zsType: ZsMemberKind.CallSignature
}

export class ZsCall<
    Overloads extends ZsOverloads = ZsOverloads
> extends ZsOwnedStruct<ZsCallDef<Overloads>> {
    declare [MEMBER_SHAPE]: $OverloadSignature<Overloads>
}
