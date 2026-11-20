import { ZsDeclKind } from "../../../core/declaration-kind.js"
import { ZsBuilder } from "../../bases/builder.js"
import type { ZsClassShaped } from "../shared.js"
import { type ZsMemberShaped } from "../../members/shared.js"
import {
    type MemberProducer,
    type MemberProvider,
    type ZsMemberProvider
} from "../../members/provider/provider.js"
import type { ZsOwner } from "../../owners/owner.js"
import { ZsInterface } from "./interface.js"

export interface ZsInterfaceAttrs<
    Members extends ZsMemberShaped = ZsMemberShaped,
    Extends extends ZsClassShaped[] = ZsClassShaped[]
> {
    members: ZsMemberProvider<ZsInterface, Members>
    extends: Extends
}

export class ZsInterfaceBuilder<
    Members extends ZsMemberShaped,
    Extends extends ZsClassShaped[]
> extends ZsBuilder<ZsInterfaceAttrs<Members, Extends>> {
    _withAttrs<Members extends ZsMemberShaped, Extends extends ZsClassShaped[]>(
        attrs: ZsInterfaceAttrs<Members, Extends>
    ) {
        return new ZsInterfaceBuilder(attrs, this._extras)
    }
    extends<NewExtends extends ZsClassShaped[]>(...types: NewExtends) {
        return this._withAttrs({ ...this._attrs, extends: types })
    }
    mixin<NewMembers extends ZsMemberShaped>(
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
