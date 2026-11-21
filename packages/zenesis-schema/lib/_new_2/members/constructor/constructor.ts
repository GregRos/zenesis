import { ZsMemberKind } from "../../../core/member-kind.js"
import type { AnyZodTuple } from "../../../core/types.js"
import { ZsOwnedStruct } from "../../owners/owned-nodes.js"
import type { ZsOwnedStructDef } from "../../bases/struct.js"
import type { __INTERNAL__ } from "../shared.js"
import type { ZsConstructorAttrs } from "./builder.js"

export interface ZsConstructorDef<Args extends AnyZodTuple = AnyZodTuple>
    extends ZsOwnedStructDef,
        ZsConstructorAttrs<Args> {
    zsType: ZsMemberKind.Constructor
}

export class ZsConstructor<
    Args extends AnyZodTuple = AnyZodTuple
> extends ZsOwnedStruct<ZsConstructorDef<Args>> {
    declare [__INTERNAL__]: { memberShape: {} }
}
