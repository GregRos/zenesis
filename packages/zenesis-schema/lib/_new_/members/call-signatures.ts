import { ZsMemberKind } from "../../core/member-kind.js"
import { ZsStructMember } from "../core/struct.js"
import {
    copyOverloads,
    type ZsOverloads,
    type ZsOverloadOutput
} from "./common.js"

export interface ZsCallDef<Overloads extends ZsOverloads> {
    readonly zsType: ZsMemberKind.CallSignature
    readonly overloads: Overloads
}

export class ZsCall<
    Overloads extends ZsOverloads = ZsOverloads
> extends ZsStructMember<
    ZsOverloadOutput<Overloads>,
    ZsCallDef<Overloads>,
    false
> {
    static create<const Overloads extends ZsOverloads>(overloads: Overloads) {
        return new ZsCall({
            zsType: ZsMemberKind.CallSignature,
            overloads: copyOverloads(overloads)
        })
    }
}
