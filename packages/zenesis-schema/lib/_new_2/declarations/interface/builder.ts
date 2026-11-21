import type { $Has_MemberShape, $Has_ClassShape } from "../../core/constraints.js"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import { ZsBuilder } from "../../core/bases/builder.js"
import {
    type MemberProducer,
    type MemberProvider,
    type ZsMemberProvider
} from "../member-provider/member-provider.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { ZsInterface } from "./interface.js"

export interface ZsInterfaceAttrs<
    Members extends $Has_MemberShape = $Has_MemberShape,
    Extends extends $Has_ClassShape[] = $Has_ClassShape[]
> {
    members: ZsMemberProvider<ZsInterface, Members>
    extends: Extends
}

export class ZsInterfaceBuilder<
    Members extends $Has_MemberShape,
    Extends extends $Has_ClassShape[]
> extends ZsBuilder<ZsInterfaceAttrs<Members, Extends>> {
    _withAttrs<Members extends $Has_MemberShape, Extends extends $Has_ClassShape[]>(
        attrs: ZsInterfaceAttrs<Members, Extends>
    ) {
        return new ZsInterfaceBuilder(attrs, this._extras)
    }
    extends<NewExtends extends $Has_ClassShape[]>(...types: NewExtends) {
        return this._withAttrs({ ...this._attrs, extends: types })
    }
    mixin<NewMembers extends $Has_MemberShape>(
        moreMembers:
            | MemberProducer<ZsInterface, NewMembers>
            | ZsMemberProvider<ZsInterface, NewMembers>
    ) {
        return this._withAttrs({
            ...this._attrs,
            members: this._attrs.members.add(moreMembers)
        })
    }

    Declare<Name extends string>(
        name: Name,
        owner?: ZsOwner
    ): ZsInterface<Name, Members, Extends> {
        return new ZsInterface<Name, Members, Extends>({
            name,
            ...this._attrs,
            ...this._extras,
            zsType: ZsDeclKind.Interface,
            owner: owner ?? this._requireDefaultOwner(),
            type: "custom"
        })
    }
}
