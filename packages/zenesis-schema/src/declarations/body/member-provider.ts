import type { $Has_MemberShape, $Get_MemberShape } from "../../core/bases/constraints.js"
import type { __INTERNAL__ } from "../../core/symbols.js"
import { seq } from "doddle"
import { isFunction } from "what-are-you"

import type { UnionToIntersection } from "../../utils/type-tools.js"
import { ZsStruct } from "../../core/bases/struct/struct.js"
import type { ZsOwned, ZsProducerContext } from "../../core/owners/owner.js"
import { ZsMemberBody } from "./membered-body.js"

export type MemberProducer<
    Decl extends ZsOwned,
    Members extends $Has_MemberShape = $Has_MemberShape
> = (context: ZsProducerContext<Decl>) => Iterable<Members>
export interface MemberProvider<Decl extends ZsOwned, Members extends $Has_MemberShape> {
    provide(self: Decl): ZsMemberBody<Members, Decl>
    def: {
        produce: MemberProducer<Decl, Members>
    }
}
export interface ZsMemberProviderDef<Decl extends ZsOwned, Members extends $Has_MemberShape> {
    produce: MemberProducer<Decl, Members>
}
export class ZsMemberProvider<
    Decl extends ZsOwned = ZsOwned,
    Members extends $Has_MemberShape = $Has_MemberShape
> extends ZsStruct<ZsMemberProviderDef<Decl, Members>> {
    static create<Arg extends ZsOwned, Members extends $Has_MemberShape>(
        body: MemberProducer<Arg, Members> | ZsMemberProvider<Arg, Members>
    ) {
        body = isFunction(body) ? body : body.def.produce
        return new ZsMemberProvider<Arg, Members>({
            produce: body
        })
    }
    declare [__INTERNAL__]: {
        classShape: UnionToIntersection<$Get_MemberShape<Members>>
    }

    /** Executes the producer with a fresh owner and IDs derived from the parent. */
    provide(self: Decl): ZsMemberBody<Members, Decl> {
        return new ZsMemberBody<Members, Decl>({
            parent: self,
            producer: this.def.produce
        })
    }

    add<NewMembers extends $Has_MemberShape>(
        moreMembers: MemberProducer<Decl, NewMembers> | MemberProvider<Decl, NewMembers>
    ) {
        const producer = typeof moreMembers === "function" ? moreMembers : moreMembers.def.produce

        return new ZsMemberProvider<Decl, Members | NewMembers>({
            ...this.def,
            produce: context => seq(this.def.produce(context)).concat(producer(context))
        })
    }
}
