import { ZodTuple } from "zod"
import { AnyZodTuple } from "../core/types.js"
import { ZsMemberKind } from "../core/member-kind.js"
import { ZsMemberNode, ZsStructural } from "../core/misc-node.js"
import { ZsMemberDef } from "./common.js"

export interface ZsConstructorDef<ZArgs extends AnyZodTuple>
    extends ZsMemberDef {
    zsType: ZsMemberKind.Constructor
    args: ZArgs
}

/**
 * Represents a class constructor declaration.
 */
export class ZsDeclConstructor<
    ZArgs extends AnyZodTuple = ZodTuple<any, any>
> extends ZsMemberNode<{}, ZsConstructorDef<ZArgs>> {
    static create<ZTuple extends AnyZodTuple>(params: ZTuple) {
        return new ZsDeclConstructor({
            zsType: ZsMemberKind.Constructor,
            args: params
        })
    }
}
