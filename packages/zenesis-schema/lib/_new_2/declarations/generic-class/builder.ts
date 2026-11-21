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
import { ZsGenericClass } from "./generic-class.js"

export interface ZsGenericClassAttrs<
    Members extends ZsMemberShaped = ZsMemberShaped,
    Abstract extends boolean = boolean,
    Parent extends ZsClassShaped | null = ZsClassShaped | null,
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> {
    members: ZsMemberProvider<ZsGenericClass, Members>
    abstract: Abstract
    parent: Parent
    vars: Vars
}

export class ZsGenericClassBuilder<
    Members extends ZsMemberShaped,
    Abstract extends boolean,
    Parent extends ZsClassShaped | null,
    Vars extends ZsTypeVars
> extends ZsBuilder<ZsGenericClassAttrs<Members, Abstract, Parent, Vars>> {
    _withAttrs<
        Members extends ZsMemberShaped,
        Abstract extends boolean,
        Parent extends ZsClassShaped | null,
        Vars extends ZsTypeVars
    >(attrs: ZsGenericClassAttrs<Members, Abstract, Parent, Vars>) {
        return new ZsGenericClassBuilder(attrs, this._extras)
    }
    abstract<NewAbstract extends boolean>(value: NewAbstract) {
        return this._withAttrs({ ...this._attrs, abstract: value })
    }
    extends<NewParent extends ZsClassShaped | null>(value: NewParent) {
        return this._withAttrs({ ...this._attrs, parent: value })
    }
    add<NewMembers extends ZsMemberShaped>(
        moreMembers:
            | MemberProducer<ZsGenericClass, NewMembers>
            | MemberProvider<ZsGenericClass, NewMembers>
    ) {
        return this._withAttrs({
            ...this._attrs,
            members: this._attrs.members.add(moreMembers)
        })
    }

    Declare<Name extends string>(
        name: Name,
        owner?: ZsOwner
    ): ZsGenericClass<Name, Members, Abstract, Parent, Vars> {
        return new ZsGenericClass<Name, Members, Abstract, Parent, Vars>({
            name,
            ...this._attrs,
            ...this._extras,
            zsType: ZsDeclKind.GenericClass,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
