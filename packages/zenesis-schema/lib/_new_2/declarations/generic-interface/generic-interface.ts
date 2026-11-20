import { doddlify } from "doddle"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { ZsTypeVar, ZsTypeVars } from "../../../generics/type-var.js"
import { getTypeArgObject } from "../../../generics/ref-objects.js"
import {
    CLASS_SHAPE,
    ZsOwnedStruct,
    type ZsClassShaped,
    type ZsDeclarationDef
} from "../../base.js"
import { type ZsMemberShaped } from "../../members/shared.js"
import { MemberFactory } from "../../members/provider/factory.js"
import { ZsMemberProvider } from "../../members/provider/provider.js"
import type { ZsOwner } from "../../owner.js"
import type { GenericMemberProducer } from "../generic-class/generic-class.js"
import type { $MembersShape } from "../shared.js"
import type { ZsGenericInterfaceAttrs } from "./builder.js"
import { ZsGenericInterfaceBuilder } from "./builder.js"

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
> extends ZsOwnedStruct<
    ZsGenericInterfaceDef<Name, Members, Extends, Vars>
> {
    declare [CLASS_SHAPE]: $MembersShape<Members>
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
        const base = ZsMemberProvider.create((self: ZsGenericInterface) =>
            producer.call(new MemberFactory(self), getTypeArgObject(vars))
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
