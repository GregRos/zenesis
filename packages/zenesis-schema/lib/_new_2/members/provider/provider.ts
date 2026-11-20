import { doddlify, seq } from "doddle"
import { isFunction } from "what-are-you"

import type { ZsMonoLike } from "../../../core/mono-type.js"
import type { UnionToIntersection } from "../../../utils/type-manipulation.js"
import { CLASS_SHAPE, type $ClassShape } from "../../base.js"
import { type $MemberShape, type ZsMemberShaped } from "../shared.js"
import { ZsStruct } from "../../struct.js"
import { bindProducer, REGISTER, type ZsOwner } from "../../owner.js"

export type MemberProducer<
    Selfref = any,
    Members extends ZsMemberShaped = ZsMemberShaped
> = (self: Selfref) => Iterable<Members>
export interface MemberProvider<Selfref, Members extends ZsMemberShaped> {
    provide(self: Selfref): ZsMemberProviderResult<Members, any>
    def: {
        produce: MemberProducer<Selfref, Members>
    }
}
export interface ZsMemberProviderResult<Members extends ZsMemberShaped, Shape> {
    members: Iterable<Members>
    schema: ZsMonoLike<Shape>
}
export interface ZsMemberProviderDef<Selfref, Members extends ZsMemberShaped> {
    produce: MemberProducer<Selfref, Members>
}
export class ZsMemberProvider<
        Arg = any,
        Members extends ZsMemberShaped = ZsMemberShaped
    >
    extends ZsStruct<ZsMemberProviderDef<Arg, Members>>
    implements ZsOwner
{
    private _nextId = 0

    private _produce(selfref: Arg) {
        return bindProducer(this.def.produce, this).bind(null)(selfref)
    }

    static create<Arg, Members extends ZsMemberShaped>(
        body: MemberProducer<Arg, Members> | ZsMemberProvider<Arg, Members>
    ) {
        body = isFunction(body) ? body : body.def.produce
        return new ZsMemberProvider<Arg, Members>({
            produce: body
        })
    }
    declare [CLASS_SHAPE]: UnionToIntersection<$MemberShape<Members>>;

    [REGISTER](member: Members): string {
        return String(this._nextId++)
    }
    private _toSchema(
        members: Iterable<Members>
    ): ZsMonoLike<$ClassShape<this>> {
        return null!
    }
    /**
     * Executes the producer and its lazy iteration with this provider as the owner.
     */
    provide(self: Arg): ZsMemberProviderResult<Members, $ClassShape<this>> {
        const members = seq(this._produce.call(null, self)).cache()
        return {
            members,
            schema: this._toSchema(members)
        }
    }
    add<NewMembers extends ZsMemberShaped>(
        moreMembers:
            | MemberProducer<Arg, NewMembers>
            | MemberProvider<Arg, NewMembers>
    ) {
        const producer =
            typeof moreMembers === "function"
                ? moreMembers
                : moreMembers.def.produce

        return new ZsMemberProvider<Arg, Members | NewMembers>({
            ...this.def,
            produce: (selfref: Arg) => {
                const bound = bindProducer(producer, this).bind(null)
                return seq(this._produce(selfref)).concat(bound(selfref))
            }
        })
    }
}
