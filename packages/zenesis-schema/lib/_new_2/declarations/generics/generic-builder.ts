import type { $Has_MemberShape } from "../../core/constraints.js"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { ZsMonoLike } from "../../core/constraints.js"
import type { ZsTypeVar, ZsTypeVars } from "../../core/generics/type-var.js"
import { getTypeArgObject, type TypeVarRefsByName } from "../../core/generics/type-var-utils.js"
import { ZsBuilder } from "../../core/bases/builder.js"
import { ZsGenericClass, type GenericMemberProducer } from "../generic-class/generic-class.js"
import { ZsGenericInterface } from "../generic-interface/generic-interface.js"
import { ZsGenericTypeAlias } from "../generic-type-alias/generic-type-alias.js"
import type { GenericTypeProducer } from "../generic-type-alias/builder.js"

export interface GenericAttrs<Vars extends ZsTypeVars = ZsTypeVars> {
    vars: Vars
}

export interface ZsGenericDef<
    InstanceType extends ZsMonoLike,
    Vars extends ZsTypeVars = ZsTypeVars
> {
    zsType: ZsDeclKind.Generic
    vars: Vars
    instanceType: InstanceType
}

export class ZsGenericBuilder<
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsBuilder<GenericAttrs<Vars>> {
    where<Name extends Vars[number]["name"], NewVar extends ZsTypeVar<Name>>(
        name: Name,
        declarator: (
            cur: Extract<Vars[number], { name: Name }>,
            others: TypeVarRefsByName<Vars>
        ) => NewVar
    ): ZsGenericBuilder<{
        [I in keyof Vars]: Vars[I]["name"] extends Name ? NewVar : Vars[I]
    }> {
        const refs = getTypeArgObject(this._attrs.vars)
        return new ZsGenericBuilder(
            {
                vars: this._attrs.vars.map((v: ZsTypeVar) =>
                    v.name === name ? declarator(v as any, refs) : v
                ) as any
            },
            this._extras
        )
    }

    class<Members extends $Has_MemberShape>(
        producer: GenericMemberProducer<ZsGenericClass, Members, Vars>
    ) {
        return ZsGenericClass.create(this._attrs.vars, producer)
    }

    interface<Members extends $Has_MemberShape>(
        producer: GenericMemberProducer<ZsGenericInterface, Members, Vars>
    ) {
        return ZsGenericInterface.create(this._attrs.vars, producer)
    }

    typeAlias<Type extends ZsMonoLike>(
        definition: GenericTypeProducer<Type, Vars>
    ) {
        return ZsGenericTypeAlias.create(this._attrs.vars, definition)
    }
}
