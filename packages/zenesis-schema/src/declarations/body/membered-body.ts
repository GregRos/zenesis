import type { $Get_MemberShape, $Has_MemberShape } from "../../core/bases/constraints.js"
import { doddle, seq } from "doddle"
import { z } from "zod"

import { ZsMemberKind } from "../../members/kinds.js"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { zenesisError } from "../../core/errors/errors.js"
import { ZsStruct } from "../../core/bases/struct/struct.js"
import { REGISTER, type ZsOwner, type ZsOwned } from "../../core/owners/owner.js"
import { bindProducer } from "../../core/owners/owner-tracker.js"
import type { ZsOwnedStruct } from "../../core/bases/struct/struct.js"
import { SchemaSet } from "../../utils/schema-set.js"
import { isMemberKind } from "../../utils/check/is-member.js"
import type { UnionToIntersection } from "../../utils/type-tools.js"
import type { MemberProducer } from "./member-provider.js"

export type $BodyShape<Members extends $Has_MemberShape> = UnionToIntersection<
    $Get_MemberShape<Members>
>

/** The object's `name`, or `undefined` if it doesn't have one. */
function getName(thing: object): string | undefined {
    return "name" in thing && typeof thing.name === "string" ? thing.name : undefined
}

export interface ZsMemberBodyDef<
    Members extends $Has_MemberShape,
    Parent extends ZsOwned = ZsOwned
> {
    producer: MemberProducer<Parent, Members>
    parent: Parent
}

/** Holds one invocation's parent, owner, registrations and cached members. */
export class ZsMemberBody<
        Members extends $Has_MemberShape = $Has_MemberShape,
        Parent extends ZsOwned = ZsOwned
    >
    extends ZsStruct<ZsMemberBodyDef<Members, Parent>>
    implements Iterable<Members>
{
    private readonly _all = new SchemaSet<ZsOwnedStruct>()
    private readonly _names = new Set<string>()
    private readonly _owner: ZsOwner = {
        [REGISTER]: (member: ZsOwnedStruct) => this._register(member)
    }
    private readonly _members = seq(() => {
        const self: ZsMemberBody<Members, Parent> = this
        return seq(function* () {
            const members = bindProducer(
                self.def.producer,
                self._owner
            )({ owner: self._owner, parent: self.def.parent })
            const yielded = new SchemaSet<ZsOwnedStruct>()
            for (const member of members) {
                self._assertOwned(member, "yielded")
                if (yielded.has(member)) {
                    throw zenesisError({
                        code: "member/double-yield",
                        message: `Member "${member.id}" was yielded more than once`
                    })
                }
                yielded.add(member)
                yield member
            }
        })
    }).cache()
    private readonly _validator = doddle(() => this._toSchema(this._members))

    /**
     * Validates that `member` was registered with this body's owner rather than a foreign one.
     * `label` identifies the member in errors; defaults to its ID, which it won't have yet while
     * it's being registered.
     */
    private _assertOwned(
        member: $Has_MemberShape | ZsOwnedStruct,
        verb: string,
        label?: string
    ): asserts member is $Has_MemberShape & ZsOwnedStruct {
        const def = (member as Partial<ZsOwnedStruct>).def
        if (def?.owner !== this._owner) {
            throw zenesisError({
                code: "member/foreign-node",
                message: `Member "${label ?? def?.id}" belongs to a different owner and cannot be ${verb} here`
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
        if (this._all.get(id)) {
            throw zenesisError({
                code: "member/id-collision",
                message: `A member with id "${id}" already exists in this body`
            })
        }
    }

    private _register(member: ZsOwnedStruct): string {
        // The member has no ID yet (this assigns it), so go by its name if it has one.
        const name = getName(member)
        const { zsType } = member.def
        this._assertOwned(member, "registered", name ?? zsType)
        if (name !== undefined) {
            this._assertNameAvailable(name)
        }
        const id =
            name !== undefined ? `${this.def.parent.id}.${name}` : `${zsType}_${this._all.size}`
        this._assertIdAvailable(id)
        if (name !== undefined) {
            this._names.add(name)
        }
        member.def.id = id
        this._all.add(member)
        return id
    }

    private _toSchema(members: Iterable<Members>): $ZsMonoLike<$BodyShape<Members>> {
        const shape: Record<string, $ZsMonoLike> = Object.create(null)
        const indexers: $ZsMonoLike[] = []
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
            let type: $ZsMonoLike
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
        let schema: $ZsMonoLike = indexers.length ? z.looseObject(shape) : z.strictObject(shape)
        for (const indexer of indexers) {
            schema = schema.and(indexer)
        }
        return schema as $ZsMonoLike<$BodyShape<Members>>
    }

    get members() {
        return this._members as Iterable<Members>
    }

    resolveValidator(): $ZsMonoLike<$BodyShape<Members>> {
        return this._validator.pull()
    }

    *[Symbol.iterator]() {
        yield* this._members
    }
}
