import { doddle, seq } from "doddle"
import { z } from "zod"

import { ZsMemberKind } from "../../../core/member-kind.js"
import type { ZsMonoLike } from "../../../core/mono-type.js"
import { zenesisError } from "../../../errors.js"
import { type ZsMemberShaped } from "../../members/shared.js"
import { ZsStruct } from "../../core/bases/struct.js"
import {
    REGISTER,
    type ZsOwner,
    type ZsParent
} from "../../core/owners/owner.js"
import { bindProducer } from "../../core/owners/owner-tracker.js"
import type { MemberProducer } from "./member-provider.js"
import {
    isMemberKind,
    type $BodyShape,
    type RegisteredMember
} from "./member-shared.js"

export interface ZsMemberBodyDef<
    Members extends ZsMemberShaped,
    Parent extends ZsParent = ZsParent
> {
    producer: MemberProducer<Parent, Members>
    parent: Parent
}

/**
 * Holds one invocation's parent, owner, registrations and cached members.
 */
export class ZsMemberBody<
    Members extends ZsMemberShaped = ZsMemberShaped,
    Parent extends ZsParent = ZsParent
>
    extends ZsStruct<ZsMemberBodyDef<Members, Parent>>
    implements Iterable<Members>
{
    private readonly _all = new Set<RegisteredMember>()
    private readonly _names = new Set<string>()
    private readonly _ids = new Set<string>()
    private readonly _owner: ZsOwner = {
        [REGISTER]: (member: RegisteredMember) => this._register(member)
    }
    private readonly _members = seq(() => {
        const self: ZsMemberBody<Members, Parent> = this
        return seq(function* () {
            const members = bindProducer(
                self.def.producer,
                self._owner
            )({ owner: self._owner, parent: self.def.parent })
            const yielded = new Set<ZsMemberShaped>()
            for (const member of members) {
                self._assertOwned(member, "yielded")
                if (yielded.has(member)) {
                    throw zenesisError({
                        code: "member/double-yield",
                        message: `Member "${member.def.name ?? member.def.zsType}" was yielded more than once`
                    })
                }
                yielded.add(member)
                yield member
            }
        })
    }).cache()
    private readonly _schema = doddle(() => this._toSchema(this._members))

    /**
     * Validates that `member` was registered with this body's owner rather than a
     * foreign one.
     */
    private _assertOwned(
        member: ZsMemberShaped,
        verb: string
    ): asserts member is ZsMemberShaped & RegisteredMember {
        const def = (member as Partial<RegisteredMember>).def
        if (def?.owner !== this._owner) {
            throw zenesisError({
                code: "member/foreign-node",
                message: `Member "${def?.name ?? def?.zsType}" belongs to a different owner and cannot be ${verb} here`
            })
        }
    }

    private _assertNameAvailable(name: string) {
        if (this._names.has(name)) {
            throw zenesisError({
                code: "member/name-collision",
                message: `A member named "${name}" already exists in this body`
            })
        }
    }

    private _assertIdAvailable(id: string) {
        if (this._ids.has(id)) {
            throw zenesisError({
                code: "member/id-collision",
                message: `A member with id "${id}" already exists in this body`
            })
        }
    }

    private _register(member: RegisteredMember): string {
        this._assertOwned(member as RegisteredMember & ZsMemberShaped, "registered")
        const { name, zsType } = member.def
        if (name !== undefined) {
            this._assertNameAvailable(name)
        }
        const id =
            name !== undefined
                ? `${this.def.parent.def.id}.${name}`
                : `${zsType}_${this._all.size}`
        this._assertIdAvailable(id)
        if (name !== undefined) {
            this._names.add(name)
        }
        this._ids.add(id)
        this._all.add(member)
        return id
    }

    private _toSchema(
        members: Iterable<Members>
    ): ZsMonoLike<$BodyShape<Members>> {
        const shape: Record<string, ZsMonoLike> = Object.create(null)
        const indexers: ZsMonoLike[] = []
        for (const member of members) {
            if (isMemberKind(member, ZsMemberKind.Indexer)) {
                indexers.push(z.record(member.def.key, member.def.value))
                continue
            }
            if (
                !isMemberKind(member, ZsMemberKind.Property) &&
                !isMemberKind(member, ZsMemberKind.Method)
            ) {
                continue
            }
            const { name, optional } = member.def
            let type: ZsMonoLike
            if (isMemberKind(member, ZsMemberKind.Property)) {
                type = member.def.type
            } else {
                const overload = member.def.overloads[0]
                if (!overload) {
                    throw zenesisError({
                        code: "member/missing-overload",
                        message: `Method "${name}" requires at least one overload`
                    })
                }
                type = overload
            }
            shape[name] = optional === "optional" ? type.optional() : type
        }
        let schema: ZsMonoLike = indexers.length
            ? z.looseObject(shape)
            : z.strictObject(shape)
        for (const indexer of indexers) {
            schema = schema.and(indexer)
        }
        return schema as ZsMonoLike<$BodyShape<Members>>
    }

    get members() {
        return this._members
    }

    get schema(): ZsMonoLike<$BodyShape<Members>> {
        return this._schema.pull()
    }

    *[Symbol.iterator]() {
        yield* this._members
    }
}
