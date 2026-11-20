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
    provide(self: Decl): ZsMemberProviderResult<Members, any, Decl>
    def: {
        produce: MemberProducer<Decl, Members>
    }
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
    static create<Arg extends ZsParent, Members extends ZsMemberShaped>(
        body: MemberProducer<Arg, Members> | ZsMemberProvider<Arg, Members>
    ) {
        body = isFunction(body) ? body : body.def.produce
        return new ZsMemberProvider<Arg, Members>({
            produce: body
        })
    }
    declare [CLASS_SHAPE]: UnionToIntersection<$MemberShape<Members>>

    /**
     * Executes the producer with a fresh owner and IDs derived from the parent.
     */
    provide(self: Decl): ZsMemberProviderResult<Members, $ClassShape<this>, Decl> {
        return new ZsMemberProviderResult({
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
            produce: (selfref: Decl) =>
                seq(this.def.produce(selfref)).concat(producer(selfref))
        })
    }
}

export interface ZsMemberProviderResultDef<
    Parent extends ZsParent,
    Members extends ZsMemberShaped
> {
    producer: MemberProducer<Parent, Members>
    parent: Parent
}

/**
 * Holds one invocation's parent, owner, registrations and cached members.
 */
export class ZsMemberProviderResult<
    Members extends ZsMemberShaped,
    Shape,
    Parent extends ZsParent = ZsParent
> extends ZsStruct<ZsMemberProviderResultDef<Parent, Members>>
    implements Iterable<Members>
{
    private readonly _all = new Set<RegisteredMember>()
    private readonly _owner: ZsOwner = {
        [REGISTER]: (member: RegisteredMember) => this._register(member)
    }
    private readonly _members = seq(() =>
        bindProducer(this.def.producer, this._owner)(this.def.parent)
    ).cache()

    private _register(member: RegisteredMember): string {
        const id =
            member.def.name !== undefined
                ? `${this.def.parent.def.id}.${member.def.name}`
                : `${member.def.zsType}_${this._all.size}`
        this._all.add(member)
        return id
    }

    private _toSchema(members: Iterable<Members>): ZsMonoLike<Shape> {
        return null!
    }

    get members() {
        return this._members
    }

    get schema(): ZsMonoLike<Shape> {
        return this._toSchema(this._members)
    }

    *[Symbol.iterator]() {
        yield* this._members
    }
}
