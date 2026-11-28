import type { $Has_MemberShape } from "../../../core/bases/constraints.js"
import type { $ZsMonoLike } from "../../../core/bases/constraints.js"
import type { ZsTypeVar, ZsTypeVars } from "../../../core/generics/type-var.js"
import { getTypeArgObject, type $TypeVarRefsByName } from "../../../core/generics/type-arg.js"
import {
    ZsGenericClass,
    type GenericMemberProducer
} from "../../../declarations/generic-class/generic-class.js"
import { ZsGenericInterface } from "../../../declarations/generic-interface/generic-interface.js"
import { ZsGenericTypeAlias } from "../../../declarations/generic-type-alias/generic-type-alias.js"
import type { ZsOwner } from "../../../core/owners/owner.js"
import type { GenericTypeAliasProducer } from "../../../declarations/generic-type-alias/builder.js"

export class GenericDeclarationFactory<Vars extends ZsTypeVars> {
    constructor(
        private readonly _owner: ZsOwner,
        private readonly _vars: Vars
    ) {}

    where<Name extends Vars[number]["name"], NewVar extends ZsTypeVar<Name>>(
        name: Name,
        declarator: (
            cur: Extract<Vars[number], { name: Name }>,
            others: $TypeVarRefsByName<Vars>
        ) => NewVar
    ): GenericDeclarationFactory<{
        [I in keyof Vars]: Vars[I]["name"] extends Name ? NewVar : Vars[I]
    }> {
        const refs = getTypeArgObject(this._vars)
        return new GenericDeclarationFactory(
            this._owner,
            this._vars.map((v: ZsTypeVar) =>
                v.name === name ? declarator(v as any, refs) : v
            ) as any
        )
    }

    class<Members extends $Has_MemberShape>(
        producer: GenericMemberProducer<ZsGenericClass, Members, Vars>
    ) {
        return ZsGenericClass.create(this._vars, producer, this._owner)
    }

    interface<Members extends $Has_MemberShape>(
        producer: GenericMemberProducer<ZsGenericInterface, Members, Vars>
    ) {
        return ZsGenericInterface.create(this._vars, producer, this._owner)
    }

    typeAlias<Type extends $ZsMonoLike>(definition: GenericTypeAliasProducer<Type, Vars>) {
        return ZsGenericTypeAlias.create(this._vars, definition, this._owner)
    }
}
