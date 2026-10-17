import { ZodTuple } from "zod"
import { AnyZodTuple } from "../core/types"
import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { ZsMemberDef } from "./common"

export interface ZsConstructorDef<ZArgs extends AnyZodTuple>
    extends ZsMemberDef {
    member: ZsMemberKind.ZsConstructor
    args: ZArgs
}

/**
 * Represents a class constructor declaration.
 */
export class ZsDeclConstructor<
    ZArgs extends AnyZodTuple = ZodTuple<any, any>
> extends ZsStructural<ZsConstructorDef<ZArgs>> {
    static create<ZTuple extends AnyZodTuple>(params: ZTuple) {
        return new ZsDeclConstructor({
            member: ZsMemberKind.ZsConstructor,
            args: params
        })
    }
}
