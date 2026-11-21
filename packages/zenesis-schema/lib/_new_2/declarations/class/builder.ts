import type { $Has_MemberShape, $Has_ClassShape } from "../../core/constraints.js"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import { ZsBuilder } from "../../core/bases/builder.js"
import {
    type MemberProducer,
    type MemberProvider,
    type ZsMemberProvider
} from "../member-provider/member-provider.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { ZsClass } from "./class.js"

export interface ZsClassAttrs<
    Members extends $Has_MemberShape = $Has_MemberShape,
    Abstract extends boolean = boolean,
    Parent extends $Has_ClassShape | null = $Has_ClassShape | null
> {
    members: ZsMemberProvider<ZsClass, Members>
    abstract: Abstract
    parent: Parent
}

export class ZsClassBuilder<
    Members extends $Has_MemberShape,
    Abstract extends boolean,
    Parent extends $Has_ClassShape | null
> extends ZsBuilder<ZsClassAttrs<Members, Abstract, Parent>> {
    _withAttrs<
        Members extends $Has_MemberShape,
        Abstract extends boolean,
        Parent extends $Has_ClassShape | null
    >(attrs: ZsClassAttrs<Members, Abstract, Parent>) {
        return new ZsClassBuilder(attrs, this._extras)
    }
    abstract<NewAbstract extends boolean>(value: NewAbstract) {
        return this._withAttrs({ ...this._attrs, abstract: value })
    }
    extends<NewParent extends $Has_ClassShape | null>(value: NewParent) {
        return this._withAttrs({ ...this._attrs, parent: value })
    }
    mixin<NewMembers extends $Has_MemberShape>(
        moreMembers:
            | MemberProducer<ZsClass, NewMembers>
            | MemberProvider<ZsClass, NewMembers>
    ) {
        return this._withAttrs({
            ...this._attrs,
            members: this._attrs.members.add(moreMembers)
        })
    }

    Declare<Name extends string>(
        name: Name,
        owner?: ZsOwner
    ): ZsClass<Name, Members, Abstract, Parent> {
        return new ZsClass<Name, Members, Abstract, Parent>({
            name,
            ...this._attrs,
            ...this._extras,
            zsType: ZsDeclKind.Class,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}
