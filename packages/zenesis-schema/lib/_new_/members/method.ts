import { ZsMemberKind } from "../../core/member-kind.js"
import { ZsStructNamedMember } from "../core/struct.js"
import {
    copyOverloads,
    type Access,
    type ZsFunctionLike,
    type ZsOverloads,
    type ZsOverloadOutput
} from "./common.js"

export interface ZsMethodDef<Overloads extends ZsOverloads> {
    readonly zsType: ZsMemberKind.Method
    readonly overloads: Overloads
    readonly access?: Access
}

export class ZsMethod<
    Overloads extends ZsOverloads = ZsOverloads
> extends ZsStructNamedMember<
    ZsOverloadOutput<Overloads>,
    ZsMethodDef<Overloads>
> {
    static create<Function extends ZsFunctionLike>(
        overload: Function
    ): ZsMethod<readonly [Function]>
    static create<const Overloads extends ZsOverloads>(
        overloads: Overloads
    ): ZsMethod<Readonly<Overloads>>
    static create(overloads: ZsFunctionLike | ZsOverloads): ZsMethod {
        const list = "def" in overloads ? [overloads] : overloads
        return new ZsMethod({
            zsType: ZsMemberKind.Method,
            overloads: copyOverloads(list)
        })
    }

    access(access: Access) {
        return new ZsMethod({ ...this.def, access }, this.owner)
    }
}
