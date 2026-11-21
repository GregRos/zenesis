import { doddlify } from "doddle"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { output } from "zod"
import { type ZsMonoLike } from "../../../core/mono-type.js"
import { ZsOwnedMonoType } from "../../core/owners/owned-nodes.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { bindProducer } from "../../core/owners/owner-tracker.js"
import type { ZsDeclarationDef } from "../shared.js"
import { ZsTypeAliasBuilder } from "./builder.js"
import type { TypeAliasProducer, ZsTypeAliasAttrs } from "./builder.js"

export interface ZsTypeAliasDef<
    Name extends string = string,
    Type extends ZsMonoLike = ZsMonoLike
> extends ZsDeclarationDef,
        ZsTypeAliasAttrs<Type> {
    name: Name
    zsType: ZsDeclKind.TypeAlias
}

export class ZsTypeAlias<
    Name extends string = string,
    Type extends ZsMonoLike = ZsMonoLike
> extends ZsOwnedMonoType<
    output<Type>,
    ZsTypeAliasDef<Name, Type> & { type: "custom" }
> {
    @doddlify
    get actsLike() {
        return bindProducer(this.def.definition, this.def.owner).call(
            this.def,
            this
        )
    }

    static create<Type extends ZsMonoLike>(
        definition: TypeAliasProducer<Type>,
        owner?: ZsOwner
    ) {
        return new ZsTypeAliasBuilder<Type>({ definition }, { owner })
    }
}