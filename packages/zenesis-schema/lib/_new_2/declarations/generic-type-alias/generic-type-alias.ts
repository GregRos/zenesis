import { doddlify } from "doddle"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { ZsMonoLike } from "../../../core/mono-type.js"
import type { INSTANCE_TYPE } from "../index.js"
import type { ZsTypeVars } from "../../../generics/type-var.js"
import { getTypeArgObject } from "../../../generics/ref-objects.js"
import { ZsOwnedStruct } from "../../owners/owned-nodes.js"
import type { ZsOwner } from "../../owners/owner.js"
import { bindProducer } from "../../owners/owner-tracker.js"
import type { $TypeArgs, ZsDeclarationDef } from "../shared.js"
import {
    ZsGenericTypeAliasBuilder,
    type GenericTypeProducer,
    type ZsGenericTypeAliasAttrs
} from "./builder.js"
import type { TYPE_VARS } from "../index.js"

export interface ZsGenericTypeAliasDef<
    Name extends string = string,
    Type extends ZsMonoLike = ZsMonoLike,
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsDeclarationDef,
        ZsGenericTypeAliasAttrs<Type, Vars> {
    zsType: ZsDeclKind.GenericTypeAlias
    name: Name
}

export class ZsGenericTypeAlias<
    Name extends string = string,
    Type extends ZsMonoLike = ZsMonoLike,
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsOwnedStruct<ZsGenericTypeAliasDef<Name, Type, Vars>> {
    declare [TYPE_VARS]: Vars;
    declare [INSTANCE_TYPE]: Type
    @doddlify
    get actsLike() {
        return bindProducer(this.def.definition, this.def.owner).call(
            this.def,
            this as ZsGenericTypeAlias,
            getTypeArgObject(this.def.vars)
        )
    }
    get vars() {
        return this.def.vars
    }

    static create<Type extends ZsMonoLike, Vars extends ZsTypeVars>(
        vars: Vars,
        definition: GenericTypeProducer<Type, Vars>,
        owner?: ZsOwner
    ) {
        return new ZsGenericTypeAliasBuilder<Type, Vars>(
            {
                definition,
                vars
            },
            { owner }
        )
    }
}
