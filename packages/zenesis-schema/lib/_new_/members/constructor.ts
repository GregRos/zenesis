import { ZsMemberKind } from "../../core/member-kind.js"
import type { AnyZodTuple } from "../../core/types.js"
import { ZsStructMember } from "../core/struct.js"
import type { Access } from "./common.js"

export interface ZsConstructorDef<Args extends AnyZodTuple> {
    readonly zsType: ZsMemberKind.Constructor
    readonly args: Args
    readonly access?: Access
}

export class ZsConstructor<
    Args extends AnyZodTuple = AnyZodTuple
> extends ZsStructMember<{}, ZsConstructorDef<Args>, false> {
    static create<Args extends AnyZodTuple>(args: Args) {
        return new ZsConstructor({ zsType: ZsMemberKind.Constructor, args })
    }

    access(access: Access) {
        return new ZsConstructor({ ...this.def, access }, this.owner)
    }
}
