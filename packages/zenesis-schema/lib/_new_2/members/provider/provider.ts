import { seq } from "doddle"
import { isFunction } from "what-are-you"

import type { UnionToIntersection } from "../../../utils/type-manipulation.js"
import type { __INTERNAL__ } from "../../bases/struct.js"
import { type $MemberShape, type ZsMemberShaped } from "../shared.js"
import { ZsStruct } from "../../bases/struct.js"
import type { ZsParent } from "../../owners/owner.js"
import { ZsMemberBody } from "./body.js"

export type MemberProducer<
    Decl extends ZsParent,
    Members extends ZsMemberShaped = ZsMemberShaped
> = (self: Decl) => Iterable<Members>
export interface MemberProvider<
    Decl extends ZsParent,
    Members extends ZsMemberShaped
> {
    provide(self: Decl): ZsMemberBody<Members>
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
    provide(self: Decl): ZsMemberBody<Members> {
        return new ZsMemberBody<Members>({
            parent: self,
            producer: this.def.produce as MemberProducer<ZsParent, Members>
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
            produce: (selfref: Decl) =>
                seq(this.def.produce(selfref)).concat(producer(selfref))
        })
    }
}
