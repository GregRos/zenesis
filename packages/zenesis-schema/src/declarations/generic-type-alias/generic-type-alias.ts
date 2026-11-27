import { __VALIDATES_LIKE__, type __INTERNAL__ } from "../../core/symbols.js"
import { doddlify } from "doddle"
import { ZsDeclKind } from "../kinds.js"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import type { ZsTypeVars } from "../../core/generics/type-var.js"
import { getTypeArgObject } from "../../core/generics/type-arg.js"
import { ZsOwnedStruct } from "../../core/bases/struct/struct.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { bindProducer } from "../../core/owners/owner-tracker.js"
import type { ZsDeclarationDef } from "../shared.js"
import {
    ZsGenericTypeAliasBuilder,
    type GenericTypeProducer,
    type ZsGenericTypeAliasAttrs
} from "./builder.js"
import type { z } from "zod"
import { _ZsInstantiation, type $MakeFunction } from "../../expressions/generic/instantiation.js"

export interface ZsGenericTypeAliasDef<
    Name extends string = string,
    Type extends $ZsMonoLike = $ZsMonoLike,
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsDeclarationDef,
        ZsGenericTypeAliasAttrs<Type, Vars> {
    zsType: ZsDeclKind.GenericTypeAlias
    name: Name
}

export class ZsGenericTypeAlias<
    Name extends string = string,
    Type extends $ZsMonoLike = $ZsMonoLike,
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsOwnedStruct<ZsGenericTypeAliasDef<Name, Type, Vars>> {
    declare [__INTERNAL__]: {
        vars: Vars
        instanceType: z.output<Type>
    }
    make: $MakeFunction<ZsGenericTypeAlias<Name, Type, Vars>> = function (...args) {
        return _ZsInstantiation.create(this as ZsGenericTypeAlias<Name, Type, Vars>, args)
    }
    resolveDefinition() {
        return bindProducer(this.def.definition, this.def.owner).call(
            this.def,
            this as ZsGenericTypeAlias,
            getTypeArgObject(this.def.vars)
        )
    }
    protected [__VALIDATES_LIKE__]() {
        return this.resolveDefinition()
    }
    get name() {
        return this.def.name
    }

    get vars() {
        return this.def.vars
    }

    static create<Type extends $ZsMonoLike, Vars extends ZsTypeVars>(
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
