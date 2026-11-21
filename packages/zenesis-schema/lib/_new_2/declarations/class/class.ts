import { doddlify } from "doddle"
import { ZsDeclKind } from "../../../core/declaration-kind.js"
import { ZsOwnedMonoType } from "../../owners/owned-nodes.js"
import { type ZsMemberShaped } from "../../members/shared.js"
import { MemberFactory } from "../../members/provider/factory.js"
import type { ZsOwner } from "../../owners/owner.js"
import {
    ZsMemberProvider,
    type MemberProducer
} from "../../members/provider/provider.js"
import type {
    __INTERNAL__,
    $MembersShape,
    ZsClassShaped,
    ZsDeclarationDef
} from "../shared.js"
import type { ZsClassAttrs } from "./builder.js"
import { ZsClassBuilder } from "./builder.js"

export interface ZsClassDef<
    Name extends string = string,
    Members extends ZsMemberShaped = ZsMemberShaped,
    Abstract extends boolean = boolean,
    Parent extends ZsClassShaped | null = ZsClassShaped | null
> extends ZsDeclarationDef,
        ZsClassAttrs<Members, Abstract, Parent> {
    name: Name
    zsType: ZsDeclKind.Class
}

export class ZsClass<
    Name extends string = string,
    Members extends ZsMemberShaped = ZsMemberShaped,
    Abstract extends boolean = boolean,
    Parent extends ZsClassShaped | null = ZsClassShaped | null
> extends ZsOwnedMonoType<
    $MembersShape<Members>,
    ZsClassDef<Name, Members, Abstract, Parent> & { type: "custom" }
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
    child(producer: MemberProducer<ZsClass, ZsMemberShaped>) {
        return new ZsClassBuilder(
            {
                members: new ZsMemberProvider({
                    produce: producer
                }),
                abstract: false,
                parent: this
            },
            {}
        )
    }

    static create<Members extends ZsMemberShaped>(
        producer: (this: MemberFactory<ZsClass>) => Iterable<Members>,
        owner?: ZsOwner
    ) {
        const base = ZsMemberProvider.create((self: ZsClass) =>
            producer.call(new MemberFactory(self))
        )

        return new ZsClassBuilder<Members, false, null>(
            {
                abstract: false,
                members: base,
                parent: null
            },
            { owner }
        )
    }
}
