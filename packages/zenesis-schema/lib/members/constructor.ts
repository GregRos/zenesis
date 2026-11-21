import { ZodTuple } from "zod"
import { AnyZodTuple } from "../core/types.js"
import type { Access } from "./common.js"
import { ZsMemberKind } from "../_new_2/members/kinds.js"
import { ZsMemberNode, ZsStructural } from "../core/misc-node.js"
import type { ZsMonoLike } from "../core/mono-type.js"
import { ZsMemberDef } from "./common.js"
import { declarationIds } from "../core/id-provider.js"

export interface ZsConstructorDef<ZArgs extends AnyZodTuple>
    extends ZsMemberDef {
    zsType: ZsMemberKind.Constructor
    args: ZArgs
    access?: Access
}

/**
 * Represents a class constructor declaration.
 */
export class ZsConstructor<
    ZArgs extends AnyZodTuple = ZodTuple<any, any>
> extends ZsMemberNode<{}, ZsConstructorDef<ZArgs>> {
    static create<ZTuple extends AnyZodTuple>(params: ZTuple) {
        return new ZsConstructor({
            zsType: ZsMemberKind.Constructor,
            args: params
        })
    }

    access(access: Access) {
        this.def.access = access
        return this
    }
}
