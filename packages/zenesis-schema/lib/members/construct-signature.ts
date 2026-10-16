import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { ZsOverloads } from "../expressions/overloads"
import { ZsMemberDef } from "./common"

export interface ZsConstructSignatureDef<Overloads extends ZsOverloads>
    extends ZsMemberDef {
    member: ZsMemberKind.ZsNewSignature
    overloads: Overloads
}

export class ZsNewSignature<
    Overloads extends ZsOverloads = ZsOverloads
> extends ZsStructural<ZsConstructSignatureDef<Overloads>> {
    static create<ZOverloads extends ZsOverloads>(params: ZOverloads) {
        return new ZsNewSignature({
            overloads: params,
            member: ZsMemberKind.ZsNewSignature
        })
    }
}
