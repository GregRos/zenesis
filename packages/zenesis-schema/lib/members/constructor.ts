import { ZodTuple } from "zod"
import { AnyZodTuple } from "../core/types"
import { ZsMemberKind } from "../core/member-kind"
import { ZsMemberNode, ZsStructural } from "../core/misc-node"
import { ZsMemberDef } from "./common"
import type { DeclarationOwners } from "../declarations/common"

export interface ZsConstructorDef<ZArgs extends AnyZodTuple>
    extends ZsMemberDef {
    memberType: ZsMemberKind.Constructor
    args: ZArgs
}

/**
 * Represents a class constructor declaration.
 */
export class ZsDeclConstructor<
    ZArgs extends AnyZodTuple = ZodTuple<any, any>
> extends ZsMemberNode<ZsConstructorDef<ZArgs>> {
    static create<Owner extends DeclarationOwners, ZTuple extends AnyZodTuple>(
        owner: Owner,
        params: ZTuple
    ) {
        return new ZsDeclConstructor({
            memberType: ZsMemberKind.Constructor,
            args: params,
            owner
        })
    }
}
