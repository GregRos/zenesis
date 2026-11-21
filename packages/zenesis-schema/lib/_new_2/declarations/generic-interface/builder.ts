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
import { ZsGenericInterface } from "./generic-interface.js"

export interface ZsGenericInterfaceAttrs<
    Members extends $Has_MemberShape = $Has_MemberShape,
    Extends extends $Has_ClassShape[] = $Has_ClassShape[],
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> {
    members: ZsMemberProvider<ZsGenericInterface, Members>
    extends: Extends
    vars: Vars
}

export class ZsGenericInterfaceBuilder<
    Members extends $Has_MemberShape,
    Extends extends $Has_ClassShape[],
    Vars extends ZsTypeVars
> extends ZsBuilder<ZsGenericInterfaceAttrs<Members, Extends, Vars>> {
    _withAttrs<
        Members extends $Has_MemberShape,
        Extends extends $Has_ClassShape[],
        Vars extends ZsTypeVars
    >(attrs: ZsGenericInterfaceAttrs<Members, Extends, Vars>) {
        return new ZsGenericInterfaceBuilder(attrs, this._extras)
    }
    extends<NewExtends extends $Has_ClassShape[]>(...types: NewExtends) {
        return this._withAttrs({ ...this._attrs, extends: types })
    }
    add<NewMembers extends $Has_MemberShape>(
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
