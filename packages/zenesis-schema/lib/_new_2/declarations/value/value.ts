import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { ZsMonoLike } from "../../../core/mono-type.js"
import { ZsOwnedStruct } from "../../core/owners/owned-nodes.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import type { ZsDeclarationDef } from "../shared.js"
import { ZsValueBuilder } from "./builder.js"
import { type ZsValueAttrs } from "./builder.js"

export interface ZsValueDef<
    Name extends string = string,
    Type extends ZsMonoLike = ZsMonoLike
> extends ZsDeclarationDef,
        ZsValueAttrs<Type> {
    zsType: ZsDeclKind.Value
    name: Name
}

export class ZsValue<
    Name extends string = string,
    Type extends ZsMonoLike = ZsMonoLike
> extends ZsOwnedStruct<ZsValueDef<Name, Type>> {
    get name() {
        return this.def.name
    }
    get annotation() {
        return this.def.annotation
    }
    get style() {
        return this.def.style
    }

    static create<Type extends ZsMonoLike>(
        annotation: Type,
        owner?: ZsOwner
    ) {
        return new ZsValueBuilder<Type>(
            {
                annotation,
                style: "const"
            },
            { owner }
        )
    }
}
