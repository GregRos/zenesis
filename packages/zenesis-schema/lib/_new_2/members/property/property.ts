import { ZsMemberKind } from "../../../core/member-kind.js"
import type { ZsMonoLike } from "../../../index.js"
import { ZsOwnedStruct } from "../../owners/owned-nodes.js"
import type { ZsOwnedStructDef } from "../../bases/struct.js"
import {
    __INTERNAL__,
    type _PropertyShape,
    type Mutability,
    type Optionality
} from "../shared.js"
import { ZsPropertyBuilder } from "./builder.js"
import type { ZsPropertyAttrs } from "./builder.js"

export interface ZsPropertyDef<Name extends string>
    extends ZsOwnedStructDef,
        ZsPropertyAttrs {
    zsType: ZsMemberKind.Property
    name: Name
}

export class ZsProperty<
    Name extends string = string,
    Type extends ZsMonoLike = ZsMonoLike,
    Readonly extends Mutability = Mutability,
    Optional extends Optionality = Optionality
> extends ZsOwnedStruct<ZsPropertyDef<Name>> {
    declare [__INTERNAL__]: {
        memberShape: _PropertyShape<Name, Type, Readonly, Optional>
    }

    static create<ZType extends ZsMonoLike>(schema: ZType) {
        return new ZsPropertyBuilder<ZType, "mutable", "required">(
            {
                access: "",
                optional: "required",
                readonly: "mutable",
                type: schema
            },
            {}
        )
    }
}
