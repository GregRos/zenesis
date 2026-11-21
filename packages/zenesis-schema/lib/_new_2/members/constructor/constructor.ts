import type { __INTERNAL__ } from "../../symbols.js"
import { ZsMemberKind } from "../../../core/member-kind.js"
import type { AnyZodTuple } from "../../core/constraints.js"
import { ZsOwnedStruct } from "../../core/owners/owned-nodes.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct.js"
import { ZsConstructorBuilder, type ZsConstructorAttrs } from "./builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"

export interface ZsConstructorDef<Args extends AnyZodTuple = AnyZodTuple>
    extends ZsOwnedStructDef,
        ZsConstructorAttrs<Args> {
    zsType: ZsMemberKind.Constructor
}

export class ZsConstructor<
    Args extends AnyZodTuple = AnyZodTuple
> extends ZsOwnedStruct<ZsConstructorDef<Args>> {
    declare [__INTERNAL__]: { memberShape: {} }

    static create<Args extends AnyZodTuple>(args: Args, owner?: ZsOwner) {
        return new ZsConstructorBuilder<Args>({ args, access: "" }, { owner })
    }
}
