import { ZsDeclKind } from "../../../core/declaration-kind.js"
import { ZsBuilder, type ZsClassShaped } from "../../base.js"
import { type ZsMemberShaped } from "../../members/shared.js"
import {
    type MemberProducer,
    type MemberProvider
} from "../../members/provider/provider.js"
import type { ZsOwner } from "../../owner.js"
import { ZsClass } from "./class.js"
import type { ZsClassAttrs } from "./shared.js"

export class ZsClassBuilder<
    Members extends ZsMemberShaped,
    Abstract extends boolean,
    Parent extends ZsClassShaped | null
> extends ZsBuilder<ZsClassAttrs<Members, Abstract, Parent>> {
    _withAttrs<
        Members extends ZsMemberShaped,
        Abstract extends boolean,
        Parent extends ZsClassShaped | null
    >(attrs: ZsClassAttrs<Members, Abstract, Parent>) {
        return new ZsClassBuilder(attrs, this._extras)
    }
    abstract<NewAbstract extends boolean>(value: NewAbstract) {
        return this._withAttrs({ ...this._attrs, abstract: value })
    }
    extends<NewParent extends ZsClassShaped | null>(value: NewParent) {
        return this._withAttrs({ ...this._attrs, parent: value })
    }
    mixin<NewMembers extends ZsMemberShaped>(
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
