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

export class ZsConstructor<
    ZArgs extends AnyZodTuple = ZodTuple<any, any>
> extends ZsStructural<ZsConstructorDef<ZArgs>> {
    static create<ZTuple extends AnyZodTuple>(params: ZTuple) {
        return new ZsConstructor({
            member: ZsMemberKind.ZsConstructor,
            args: params
        })
    }
}
