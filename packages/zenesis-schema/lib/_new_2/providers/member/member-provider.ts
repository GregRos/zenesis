import { seq } from "doddle"
import { isFunction } from "what-are-you"

import type { UnionToIntersection } from "../../../utils/type-manipulation.js"
import type { __INTERNAL__ } from "../../core/bases/struct.js"
import { type $MemberShape, type ZsMemberShaped } from "../../members/shared.js"
import { ZsStruct } from "../../core/bases/struct.js"
import type { ZsParent, ZsProducerContext } from "../../core/owners/owner.js"
import { ZsMemberBody } from "./member-body.js"

export type MemberProducer<
    Decl extends ZsParent,
    Members extends ZsMemberShaped = ZsMemberShaped
> = (context: ZsProducerContext<Decl>) => Iterable<Members>
export interface MemberProvider<
    Decl extends ZsParent,
    Members extends ZsMemberShaped
> {
    provide(self: Decl): ZsMemberBody<Members, Decl>
    def: {
        produce: MemberProducer<Decl, Members>
    }
}
export interface ZsMemberProviderDef<
    Decl extends ZsParent,
    Members extends ZsMemberShaped
> {
    produce: MemberProducer<Decl, Members>
}
export class ZsMemberProvider<
    Decl extends ZsParent = ZsParent,
    Members extends ZsMemberShaped = ZsMemberShaped
> extends ZsStruct<ZsMemberProviderDef<Decl, Members>> {
    static create<Arg extends ZsParent, Members extends ZsMemberShaped>(
        body: MemberProducer<Arg, Members> | ZsMemberProvider<Arg, Members>
    ) {
        body = isFunction(body) ? body : body.def.produce
        return new ZsMemberProvider<Arg, Members>({
            produce: body
        })
    }
    declare [__INTERNAL__]: {
        classShape: UnionToIntersection<$MemberShape<Members>>
    }

    /**
     * Executes the producer with a fresh owner and IDs derived from the parent.
     */
    provide(self: Decl): ZsMemberBody<Members, Decl> {
        return new ZsMemberBody<Members, Decl>({
            parent: self,
            producer: this.def.produce
        })
    }

    add<NewMembers extends ZsMemberShaped>(
        moreMembers:
            | MemberProducer<Decl, NewMembers>
            | MemberProvider<Decl, NewMembers>
    ) {
        const producer =
            typeof moreMembers === "function"
                ? moreMembers
                : moreMembers.def.produce

        return new ZsMemberProvider<Decl, Members | NewMembers>({
            ...this.def,
            produce: context =>
                seq(this.def.produce(context)).concat(producer(context))
        })
    }
}
