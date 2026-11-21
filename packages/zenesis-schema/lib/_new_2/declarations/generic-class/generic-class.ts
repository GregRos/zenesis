import { doddlify } from "doddle"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { ZsTypeVar, ZsTypeVars } from "../../../generics/type-var.js"
import {
    getTypeArgObject,
    type TypeVarRefsByName
} from "../../../generics/ref-objects.js"
import { ZsOwnedStruct } from "../../owners/owned-nodes.js"
import { type ZsMemberShaped } from "../../members/shared.js"
import { MemberFactory } from "../../members/provider/factory.js"
import { ZsMemberProvider } from "../../members/provider/provider.js"
import type { ZsOwner } from "../../owners/owner.js"
import type {
    __INTERNAL__,
    $MembersShape,
    ZsClassShaped,
    ZsDeclarationDef
} from "../shared.js"
import type { ZsGenericClassAttrs } from "./builder.js"
import { ZsGenericClassBuilder } from "./builder.js"
import { _ZsInstantiation, type $MakeFunction } from "../generics/instantiation.js"

export interface ZsGenericClassDef<
    Name extends string = string,
    Members extends ZsMemberShaped = ZsMemberShaped,
    Abstract extends boolean = boolean,
    Parent extends ZsClassShaped | null = ZsClassShaped | null,
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> extends ZsDeclarationDef,
        ZsGenericClassAttrs<Members, Abstract, Parent, Vars> {
    zsType: ZsDeclKind.GenericClass
    name: Name
}

export type GenericMemberProducer<
    Self,
    Members extends ZsMemberShaped,
    Vars extends ZsTypeVars
> = (
    this: MemberFactory<Self>,
    vars: TypeVarRefsByName<Vars>
) => Iterable<Members>

export class ZsGenericClass<
    Name extends string = string,
    Members extends ZsMemberShaped = ZsMemberShaped,
    Abstract extends boolean = boolean,
    Parent extends ZsClassShaped | null = ZsClassShaped | null,
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> extends ZsOwnedStruct<
    ZsGenericClassDef<Name, Members, Abstract, Parent, Vars>
> {
    declare [__INTERNAL__]: {
        vars: Vars
        instanceType: $MembersShape<Members>
        classShape: true
    }
    make: $MakeFunction<this> = (...args) => _ZsInstantiation.create(this, args)
    get instanceSchema() {
        return this.body.schema
    }
    @doddlify
    get body() {
        return this.def.members.provide(this)
    }
    get members() {
        return this.body.members
    }
    get vars() {
        return this.def.vars
    }

    static create<Members extends ZsMemberShaped, Vars extends ZsTypeVars>(
        vars: Vars,
        producer: GenericMemberProducer<ZsGenericClass, Members, Vars>,
        owner?: ZsOwner
    ) {
        const base = ZsMemberProvider.create((self: ZsGenericClass) =>
            producer.call(new MemberFactory(self), getTypeArgObject(vars))
        )

        return new ZsGenericClassBuilder<Members, false, null, Vars>(
            {
                members: base,
                abstract: false,
                parent: null,
                vars
            },
            { owner }
        )
    }
}
