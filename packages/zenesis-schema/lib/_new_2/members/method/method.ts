import { z } from "zod"
import { ZsMemberKind } from "../../../core/member-kind.js"
import {
    ZsFunction,
    type $OverloadSignature,
    type ZsMonoLike,
    type ZsOverloads
} from "../../../index.js"
import { ZsOwnedStruct } from "../../owners/owned-nodes.js"
import type { ZsOwnedStructDef } from "../../bases/struct.js"
import { type __INTERNAL__, type _PropertyShape, type Optionality } from "../shared.js"
import { ZsMethodBuilder } from "./builder.js"
import type { ZsMethodAttrs } from "./builder.js"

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
    Name extends string,
    Overloads extends ZsOverloads = ZsOverloads,
    Optional extends Optionality = Optionality
> extends ZsOwnedStruct<ZsMethodDef<Name, Overloads, Optional>> {
    declare [__INTERNAL__]: {
        memberShape: _PropertyShape<
            Name,
            ZsMonoLike<$OverloadSignature<Overloads>>,
            "mutable",
            Optional
        >
    }

    static create<const Overloads extends ZsOverloads>(overloads: Overloads) {
        return new ZsMethodBuilder<Overloads, "required">(
            {
                optional: "required",
                access: "",
                overloads: overloads
            },
            {}
        )
    }
}

const m = ZsMethod.create([
    ZsFunction.create().args(z.string()).returns(z.number()),
    ZsFunction.create().args(z.number()).returns(z.string())
])
    .optional()
    .Declare("dsfsdfd")
