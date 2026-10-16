import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { ZsOverloads } from "../expressions/overloads"
import { ZsMemberDef } from "./common"

export interface ZsNewSignatureDef<Overloads extends ZsOverloads>
    extends ZsMemberDef {
    member: ZsMemberKind.ZsConstructSignature
    overloads: Overloads
}

export class ZsConstructSignature<
    Overloads extends ZsOverloads = ZsOverloads
> extends ZsStructural<ZsNewSignatureDef<Overloads>> {
    static create<ZOverloads extends ZsOverloads>(params: ZOverloads) {
        return new ZsConstructSignature({
            overloads: params,
            member: ZsMemberKind.ZsConstructSignature
        })
    }
}
