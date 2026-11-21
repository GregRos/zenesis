import type { $Has_MemberShape, $Has_ClassShape } from "../../core/constraints.js"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { ZsTypeVar, ZsTypeVars } from "../../core/generics/type-var.js"
import { ZsBuilder } from "../../core/bases/builder.js"
import {
    type MemberProducer,
    type MemberProvider,
    type ZsMemberProvider
} from "../member-provider/member-provider.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { ZsGenericClass } from "./generic-class.js"

export interface ZsGenericClassAttrs<
    Members extends $Has_MemberShape = $Has_MemberShape,
    Abstract extends boolean = boolean,
    Parent extends $Has_ClassShape | null = $Has_ClassShape | null,
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> {
    members: ZsMemberProvider<ZsGenericClass, Members>
    abstract: Abstract
    parent: Parent
    vars: Vars
}

export class ZsGenericClassBuilder<
    Members extends $Has_MemberShape,
    Abstract extends boolean,
    Parent extends $Has_ClassShape | null,
    Vars extends ZsTypeVars
> extends ZsBuilder<ZsGenericClassAttrs<Members, Abstract, Parent, Vars>> {
    _withAttrs<
        Members extends $Has_MemberShape,
        Abstract extends boolean,
        Parent extends $Has_ClassShape | null,
        Vars extends ZsTypeVars
    >(attrs: ZsGenericClassAttrs<Members, Abstract, Parent, Vars>) {
        return new ZsGenericClassBuilder(attrs, this._extras)
    }
    abstract<NewAbstract extends boolean>(value: NewAbstract) {
        return this._withAttrs({ ...this._attrs, abstract: value })
    }
    extends<NewParent extends $Has_ClassShape | null>(value: NewParent) {
        return this._withAttrs({ ...this._attrs, parent: value })
    }
    add<NewMembers extends $Has_MemberShape>(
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
