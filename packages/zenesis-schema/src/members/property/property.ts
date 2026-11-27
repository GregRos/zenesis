import type { __INTERNAL__ } from "../../core/symbols.js"
import { ZsMemberKind } from "../kinds.js"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsOwnedStruct } from "../../core/bases/struct/struct.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct/struct.js"
import { type _PropertyShape, type Mutability, type Optionality } from "../shared.js"
import { ZsPropertyBuilder } from "./builder.js"
import type { ZsPropertyAttrs } from "./builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"

export interface ZsPropertyDef<Name extends string> extends ZsOwnedStructDef, ZsPropertyAttrs {
    zsType: ZsMemberKind.Property
    name: Name
}

export class ZsProperty<
    Name extends string = string,
    Type extends $ZsMonoLike = $ZsMonoLike,
    Readonly extends Mutability = Mutability,
    Optional extends Optionality = Optionality
> extends ZsOwnedStruct<ZsPropertyDef<Name>> {
    declare [__INTERNAL__]: {
        memberShape: _PropertyShape<Name, Type, Readonly, Optional>
    }

    get name() {
        return this.def.name
    }

    static create<ZType extends $ZsMonoLike>(schema: ZType, owner?: ZsOwner) {
        return new ZsPropertyBuilder<ZType, "mutable", "required">(
            {
                access: "",
                optional: "required",
                readonly: "mutable",
                type: schema
            },
            { owner }
        )
    }
}
