import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { ZsOverloads } from "../expressions/overloads"
import { ZsMemberDef } from "./common"

export interface ZsCallSignatureDef<Overloads extends ZsOverloads>
    extends ZsMemberDef {
    member: ZsMemberKind.ZsCallSignature
    overloads: Overloads
}

export class ZsCallSignature<
    Overloads extends ZsOverloads = ZsOverloads
> extends ZsStructural<ZsCallSignatureDef<Overloads>> {
    static create<ZOverloads extends ZsOverloads>(params: ZOverloads) {
        return new ZsCallSignature({
            member: ZsMemberKind.ZsCallSignature,
            overloads: params
        })
    }
}
