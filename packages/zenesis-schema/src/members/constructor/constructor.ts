import type { __INTERNAL__ } from "../../core/symbols.js"
import { ZsMemberKind } from "../kinds.js"
import type { $ZodTuple } from "../../core/bases/constraints.js"
import { ZsOwnedStruct } from "../../core/bases/struct/struct.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct/struct.js"
import { ZsConstructorBuilder, type ZsConstructorAttrs } from "./builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"

export interface ZsConstructorDef<Args extends $ZodTuple = $ZodTuple>
    extends ZsOwnedStructDef,
        ZsConstructorAttrs<Args> {
    zsType: ZsMemberKind.Constructor
}

export class ZsConstructor<Args extends $ZodTuple = $ZodTuple> extends ZsOwnedStruct<
    ZsConstructorDef<Args>
> {
    declare [__INTERNAL__]: { memberShape: {} }

    static create<Args extends $ZodTuple>(args: Args, owner?: ZsOwner) {
        return new ZsConstructorBuilder<Args>({ args, access: "" }, { owner })
    }
}
