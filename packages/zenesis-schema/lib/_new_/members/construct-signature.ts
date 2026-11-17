import { ZsMemberKind } from "../../core/member-kind.js"
import { ZsStructMember } from "../core/struct.js"
import {
    copyOverloads,
    type ZsConstructOutput,
    type ZsOverloads
} from "./common.js"

export interface ZsConstructDef<Overloads extends ZsOverloads> {
    readonly zsType: ZsMemberKind.ConstructSignature
    readonly overloads: Overloads
}

export class ZsConstruct<
    Overloads extends ZsOverloads = ZsOverloads
> extends ZsStructMember<
    ZsConstructOutput<Overloads>,
    ZsConstructDef<Overloads>,
    false
> {
    static create<const Overloads extends ZsOverloads>(overloads: Overloads) {
        return new ZsConstruct({
            zsType: ZsMemberKind.ConstructSignature,
            overloads: copyOverloads(overloads)
        })
    }
}
