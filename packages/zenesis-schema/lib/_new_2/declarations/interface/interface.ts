import { doddlify } from "doddle"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import { ZsOwnedMonoType } from "../../owners/owned-nodes.js"
import { type ZsMemberShaped } from "../../members/shared.js"
import { MemberFactory } from "../../members/provider/factory.js"
import { ZsMemberProvider } from "../../members/provider/provider.js"
import type { ZsOwner } from "../../owners/owner.js"
import type {
    __INTERNAL__,
    $MembersShape,
    ZsClassShaped,
    ZsDeclarationDef
} from "../shared.js"
import type { ZsInterfaceAttrs } from "./builder.js"
import { ZsInterfaceBuilder } from "./builder.js"

export interface ZsInterfaceDef<
    Name extends string = string,
    Members extends ZsMemberShaped = ZsMemberShaped,
    Extends extends ZsClassShaped[] = ZsClassShaped[]
> extends ZsDeclarationDef,
        ZsInterfaceAttrs<Members, Extends> {
    name: Name
    zsType: ZsDeclKind.Interface
}

export class ZsInterface<
    Name extends string = string,
    Members extends ZsMemberShaped = ZsMemberShaped,
    Extends extends ZsClassShaped[] = ZsClassShaped[]
> extends ZsOwnedMonoType<
    $MembersShape<Members>,
    ZsInterfaceDef<Name, Members, Extends> & { type: "custom" }
> {
    declare [__INTERNAL__]: { classShape: $MembersShape<Members> }
    @doddlify
    get body() {
        return this.def.members.provide(this)
    }
    get members() {
        return this.body.members
    }
    get actsLike() {
        return this.body.schema
    }

    static create<Members extends ZsMemberShaped>(
        producer: (this: MemberFactory<ZsInterface>) => Iterable<Members>,
        owner?: ZsOwner
    ) {
        const base = ZsMemberProvider.create((self: ZsInterface) =>
            producer.call(new MemberFactory(self))
        )

        return new ZsInterfaceBuilder<Members, []>(
            {
                members: base,
                extends: []
            },
            { owner }
        )
    }
}
