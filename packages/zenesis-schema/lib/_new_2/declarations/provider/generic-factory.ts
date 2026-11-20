import type { ZsMonoLike } from "../../../core/mono-type.js"
import type { ZsTypeVar, ZsTypeVars } from "../../../generics/type-var.js"
import {
    getTypeArgObject,
    type TypeVarRefsByName
} from "../../../generics/ref-objects.js"
import type { ZsMemberShaped } from "../../members/shared.js"
import {
    ZsGenericClass,
    type GenericMemberProducer
} from "../generic-class/generic-class.js"
import { ZsGenericInterface } from "../generic-interface/generic-interface.js"
import { ZsGenericTypeAlias } from "../generic-type-alias/generic-type-alias.js"
import type { GenericTypeProducer } from "../generic-type-alias/shared.js"
import type { ZsOwner } from "../../owner.js"
import { DeclarationFactoryBase } from "./shared.js"

export class GenericDeclarationFactory<
    Vars extends ZsTypeVars
> extends DeclarationFactoryBase {
    constructor(
        owner: ZsOwner,
        private readonly _vars: Vars
    ) {
        super(owner)
    }

    where<Name extends Vars[number]["name"], NewVar extends ZsTypeVar<Name>>(
        name: Name,
        declarator: (
            cur: Extract<Vars[number], { name: Name }>,
            others: TypeVarRefsByName<Vars>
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

    class<Name extends string, Members extends ZsMemberShaped>(
        name: Name,
        producer: GenericMemberProducer<ZsGenericClass, Members, Vars>
    ) {
        return ZsGenericClass.create(this._vars, producer).Declare(
            name,
            this._owner
        )
    }

    interface<Name extends string, Members extends ZsMemberShaped>(
        name: Name,
        producer: GenericMemberProducer<ZsGenericInterface, Members, Vars>
    ) {
        return ZsGenericInterface.create(this._vars, producer).Declare(
            name,
            this._owner
        )
    }

    typeAlias<Name extends string, Type extends ZsMonoLike>(
        name: Name,
        definition: GenericTypeProducer<Type, Vars>
    ) {
        return ZsGenericTypeAlias.create(this._vars, definition).Declare(
            name,
            this._owner
        )
    }
}
