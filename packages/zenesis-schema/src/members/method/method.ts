import type { __INTERNAL__ } from "../../core/symbols.js"
import { ZsMemberKind } from "../kinds.js"
import { type $OverloadSignature, type ZsOverloads } from "../shared.js"
import { type $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsOwnedStruct } from "../../core/bases/struct/struct.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct/struct.js"
import { type _PropertyShape, type Optionality } from "../shared.js"
import { ZsMethodBuilder } from "./builder.js"
import type { ZsMethodAttrs } from "./builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"

export interface ZsMethodDef<
    Name extends string,
    Overloads extends ZsOverloads,
    Optional extends Optionality
> extends ZsMethodAttrs<Overloads, Optional>,
        ZsOwnedStructDef {
    zsType: ZsMemberKind.Method
    name: Name
}

export class ZsMethod<
    Name extends string = string,
    Overloads extends ZsOverloads = ZsOverloads,
    Optional extends Optionality = Optionality
> extends ZsOwnedStruct<ZsMethodDef<Name, Overloads, Optional>> {
    declare [__INTERNAL__]: {
        memberShape: _PropertyShape<
            Name,
            $ZsMonoLike<$OverloadSignature<Overloads>>,
            "mutable",
            Optional
        >
    }

    get name() {
        return this.def.name
    }

    get isOverloaded() {
        return this.def.overloads.length > 1
    }

    static create<const Overloads extends ZsOverloads>(overloads: Overloads, owner?: ZsOwner) {
        return new ZsMethodBuilder<Overloads, "required">(
            {
                optional: "required",
                access: "",
                overloads: overloads
            },
            { owner }
        )
    }
}
