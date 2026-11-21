import { doddlify } from "doddle"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { ZsTypeVar, ZsTypeVars } from "../../../generics/type-var.js"
import { getTypeArgObject } from "../../../generics/ref-objects.js"
import { ZsOwnedStruct } from "../../core/owners/owned-nodes.js"
import { type ZsMemberShaped } from "../../members/shared.js"
import { MemberFactory } from "../../providers/member/member-factory.js"
import { ZsMemberProvider } from "../../providers/member/member-provider.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import type { ZsProducerContext } from "../../core/owners/owner.js"
import type { GenericMemberProducer } from "../generic-class/generic-class.js"
import type {
    __INTERNAL__,
    $MembersShape,
    ZsClassShaped,
    ZsDeclarationDef
} from "../shared.js"
import type { ZsGenericInterfaceAttrs } from "./builder.js"
import { ZsGenericInterfaceBuilder } from "./builder.js"
import {
    _ZsInstantiation,
    type $MakeFunction
} from "../generics/instantiation.js"

export interface ZsGenericInterfaceDef<
    Name extends string = string,
    Members extends ZsMemberShaped = ZsMemberShaped,
    Extends extends ZsClassShaped[] = ZsClassShaped[],
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> extends ZsDeclarationDef,
        ZsGenericInterfaceAttrs<Members, Extends, Vars> {
    zsType: ZsDeclKind.GenericInterface
    name: Name
}
export class ZsGenericInterface<
    Name extends string = string,
    Members extends ZsMemberShaped = ZsMemberShaped,
    Extends extends ZsClassShaped[] = ZsClassShaped[],
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> extends ZsOwnedStruct<ZsGenericInterfaceDef<Name, Members, Extends, Vars>> {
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
        producer: GenericMemberProducer<ZsGenericInterface, Members, Vars>,
        owner?: ZsOwner
    ) {
        const base = ZsMemberProvider.create(({ owner, parent }: ZsProducerContext<ZsGenericInterface>) =>
            producer.call(new MemberFactory(parent, owner), getTypeArgObject(vars))
        )

        return new ZsGenericInterfaceBuilder<Members, [], Vars>(
            {
                members: base,
                extends: [],
                vars
            },
            { owner }
        )
    }
}
