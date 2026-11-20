import { seq } from "doddle"
import { isFunction } from "what-are-you"

import type { ZsMonoLike } from "../../../core/mono-type.js"
import type { UnionToIntersection } from "../../../utils/type-manipulation.js"
import { CLASS_SHAPE, type $ClassShape } from "../../base.js"
import { type $MemberShape, type ZsMemberShaped } from "../shared.js"
import { ZsStruct } from "../../struct.js"
import {
    bindProducer,
    REGISTER,
    type ZsOwner,
    type ZsParent
} from "../../owner.js"

interface RegisteredMember {
    readonly def: {
        readonly zsType: string
        readonly name?: string
    }
}

export type MemberProducer<
    Decl extends ZsParent,
    Members extends ZsMemberShaped = ZsMemberShaped
> = (self: Decl) => Iterable<Members>
export interface MemberProvider<Decl extends ZsParent, Members extends ZsMemberShaped> {
    provide(self: Decl): ZsMemberProviderResult<Members, any>
    def: {
        produce: MemberProducer<Decl, Members>
    }
}
export interface ZsMemberProviderResult<Members extends ZsMemberShaped, Shape> {
    members: Iterable<Members>
    schema: ZsMonoLike<Shape>
}
export interface ZsMemberProviderDef<Decl extends ZsParent, Members extends ZsMemberShaped> {
    produce: MemberProducer<Decl, Members>
}
export class ZsMemberProvider<
        Decl extends ZsParent = ZsParent,
        Members extends ZsMemberShaped = ZsMemberShaped
    >
    extends ZsStruct<ZsMemberProviderDef<Decl, Members>>
{
    private _produce(selfref: Decl) {
        const registered = new Set<RegisteredMember>()
        const owner: ZsOwner = {
            [REGISTER]: (member: RegisteredMember) =>
                this._register(member, selfref, registered)
        }
        return bindProducer(this.def.produce, owner).call(this.def, selfref)
    }

    static create<Arg extends ZsParent, Members extends ZsMemberShaped>(
        body: MemberProducer<Arg, Members> | ZsMemberProvider<Arg, Members>
    ) {
        body = isFunction(body) ? body : body.def.produce
        return new ZsMemberProvider<Arg, Members>({
            produce: body
        })
    }
    declare [CLASS_SHAPE]: UnionToIntersection<$MemberShape<Members>>

    private _register(
        member: RegisteredMember,
        parent: Decl,
        registered: Set<RegisteredMember>
    ): string {
        const id =
            member.def.name !== undefined
                ? `${parent.def.id}.${member.def.name}`
                : `${member.def.zsType}_${registered.size}`
        registered.add(member)
        return id
    }
    private _toSchema(
        members: Iterable<Members>
    ): ZsMonoLike<$ClassShape<this>> {
        return null!
    }
    /**
     * Executes the producer with a fresh owner and IDs derived from the parent.
     */
    provide(self: Decl): ZsMemberProviderResult<Members, $ClassShape<this>> {
        const members = seq(this._produce(self)).cache()
        return {
            members,
            schema: this._toSchema(members)
        }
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
