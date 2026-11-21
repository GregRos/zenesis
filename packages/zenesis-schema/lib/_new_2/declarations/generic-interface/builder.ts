import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { ZsTypeVar, ZsTypeVars } from "../../core/generics/type-var.js"
import { ZsBuilder } from "../../core/bases/builder.js"
import type { ZsClassShaped } from "../shared.js"
import { type ZsMemberShaped } from "../../members/shared.js"
import {
    type MemberProducer,
    type MemberProvider,
    type ZsMemberProvider
} from "../../providers/member/member-provider.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { ZsGenericInterface } from "./generic-interface.js"

export interface ZsGenericInterfaceAttrs<
    Members extends ZsMemberShaped = ZsMemberShaped,
    Extends extends ZsClassShaped[] = ZsClassShaped[],
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> {
    members: ZsMemberProvider<ZsGenericInterface, Members>
    extends: Extends
    vars: Vars
}

export class ZsGenericInterfaceBuilder<
    Members extends ZsMemberShaped,
    Extends extends ZsClassShaped[],
    Vars extends ZsTypeVars
> extends ZsBuilder<ZsGenericInterfaceAttrs<Members, Extends, Vars>> {
    _withAttrs<
        Members extends ZsMemberShaped,
        Extends extends ZsClassShaped[],
        Vars extends ZsTypeVars
    >(attrs: ZsGenericInterfaceAttrs<Members, Extends, Vars>) {
        return new ZsGenericInterfaceBuilder(attrs, this._extras)
    }
    extends<NewExtends extends ZsClassShaped[]>(...types: NewExtends) {
        return this._withAttrs({ ...this._attrs, extends: types })
    }
    add<NewMembers extends ZsMemberShaped>(
        moreMembers:
            | MemberProducer<ZsGenericInterface, NewMembers>
            | MemberProvider<ZsGenericInterface, NewMembers>
    ) {
        return this._withAttrs({
            ...this._attrs,
            members: this._attrs.members.add(moreMembers)
        })
    }

    Declare<Name extends string>(
        name: Name,
        owner?: ZsOwner
    ): ZsGenericInterface<Name, Members, Extends, Vars> {
        return new ZsGenericInterface<Name, Members, Extends, Vars>({
            name,
            ...this._attrs,
            ...this._extras,
            zsType: ZsDeclKind.GenericInterface,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
