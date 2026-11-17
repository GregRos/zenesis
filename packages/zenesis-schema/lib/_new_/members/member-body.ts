import { doddle, seq } from "doddle"
import { z } from "zod"
import type { ZsMonoLike } from "../../core/mono-type.js"
import type { ZsShape } from "../../core/types.js"
import { zenesisError } from "../../errors.js"
import type { UnionToIntersection } from "../../utils/type-manipulation.js"
import {
    isOwner,
    OriginContextTracker,
    requireOwner,
    type ZsOwner
} from "../core/owner.js"
import {
    ZsDeclareMember,
    type ZsStructType,
    type ZsStructGeneric,
    type ZsTypeSelfref,
    type ZsGenericSelfref
} from "../core/struct.js"
import { ZsProperty } from "./property.js"
import { ZsMethod } from "./method.js"
import { ZsIndexer } from "./indexer.js"
import { ZsImplements } from "./implements.js"
import type { ZsConstructor } from "./constructor.js"
import type { ZsCall } from "./call-signatures.js"
import type { ZsConstruct } from "./construct-signature.js"
import type { ZsShapedType } from "./common.js"

export type ZsClassMember = ZsDeclareMember<
    unknown,
    ZsProperty | ZsMethod | ZsIndexer | ZsImplements | ZsConstructor
>
export type ZsInterfaceMember = ZsDeclareMember<
    unknown,
    ZsProperty | ZsMethod | ZsIndexer | ZsImplements | ZsCall | ZsConstruct
>

export type ZsMemberShapeOf<Member> = Member extends {
    readonly __MEMBER_SHAPE__: infer Shape
}
    ? Shape
    : never

export type ZsBodyOutput<Member extends ZsDeclareMember> = [Member] extends [
    never
]
    ? {}
    : UnionToIntersection<ZsMemberShapeOf<Member>>

type MemberSchema<Member> = Member extends {
    def: { inner: ZsProperty<infer Schema> }
}
    ? Schema
    : Member extends {
            __MEMBER_SHAPE__: infer Shape
            name: infer Name
        }
      ? Name extends keyof Shape
          ? ZsMonoLike<Shape[Name]>
          : never
      : never

type OwnSchemas<Member extends ZsDeclareMember> = {
    [Item in Member as Item["def"]["inner"] extends ZsProperty | ZsMethod
        ? Item["name"] & string
        : never]: MemberSchema<Item>
}

type ParentSchemas<Member> = Member extends {
    def: { inner: ZsImplements<infer Parent> }
}
    ? Parent["shape"]
    : never

export type ZsBodyShape<Member extends ZsDeclareMember> = OwnSchemas<Member> &
    ([ParentSchemas<Member>] extends [never]
        ? {}
        : UnionToIntersection<ParentSchemas<Member>>)

export interface ZsMemberBodyLike<
    Member extends ZsDeclareMember = ZsDeclareMember
> {
    _bind(self: unknown, owner: ZsOwner): ZsBoundMemberBody<Member>
}

export type ZsBodyMember<Body extends ZsMemberBodyLike> =
    Body extends ZsMemberBodyLike<infer Member> ? Member : never

export function bindMemberBody<Body extends ZsMemberBodyLike>(
    body: Body,
    self: unknown,
    owner: ZsOwner
): ZsBoundMemberBody<ZsBodyMember<Body>> {
    return body._bind(self, owner) as ZsBoundMemberBody<ZsBodyMember<Body>>
}

export class ZsMemberBody<
    Member extends ZsDeclareMember = ZsDeclareMember,
    Self = unknown
> implements ZsMemberBodyLike<Member>
{
    constructor(
        private readonly _declarations: (self: Self) => Iterable<Member>
    ) {
        Object.freeze(this)
    }

    declarations(
        self: Self,
        owner = requireOwner(isOwner(self) ? self : undefined)
    ) {
        const source = this._declarations
        return OriginContextTracker.bindIterable(owner, {
            [Symbol.iterator]() {
                return source(self)[Symbol.iterator]()
            }
        })
    }

    _bind(self: unknown, owner: ZsOwner) {
        // The structure supplies the self/context type selected when the body was built.
        return new ZsBoundMemberBody(this.declarations(self as Self, owner))
    }

    static create<Self, Member extends ZsDeclareMember>(
        declarations: (self: Self) => Iterable<Member>
    ) {
        return new ZsMemberBody(declarations)
    }

    static createType<
        Struct extends ZsStructType = ZsStructType,
        Member extends ZsDeclareMember = ZsDeclareMember
    >(declarations: (self: ZsTypeSelfref<Struct>) => Iterable<Member>) {
        return new ZsMemberBody(declarations)
    }

    static createGeneric<
        Struct extends ZsStructGeneric = ZsStructGeneric,
        Member extends ZsDeclareMember = ZsDeclareMember
    >(declarations: (self: ZsGenericSelfref<Struct>) => Iterable<Member>) {
        return new ZsMemberBody(declarations)
    }
}

export class ZsBoundMemberBody<Member extends ZsDeclareMember = ZsDeclareMember>
    implements Iterable<Member>
{
    private readonly _declarations
    private readonly _definition

    constructor(declarations: Iterable<Member>) {
        this._declarations = seq(declarations)
            .map(member => {
                if (!(member instanceof ZsDeclareMember)) {
                    return zenesisError({
                        code: "body/undeclared-member",
                        message: "Member bodies only accept declared members."
                    })
                }
                return member
            })
            .cache()
        this._definition = doddle(() => {
            const shape: ZsShape = {}
            const parents: ZsShapedType[] = []
            let indexers: ZsMonoLike | undefined
            for (const member of this._declarations) {
                const inner = member.def.inner
                if (inner instanceof ZsProperty || inner instanceof ZsMethod) {
                    const name = member.def.name
                    if (name === undefined) {
                        return zenesisError({
                            code: "body/unnamed-member",
                            message:
                                "Properties and methods require declaration names."
                        })
                    }
                    if (Object.hasOwn(shape, name)) {
                        return zenesisError({
                            code: "body/duplicate-member",
                            message: `Duplicate field name ${name} in class`
                        })
                    }
                    const schema =
                        inner instanceof ZsProperty
                            ? inner.def.innerType
                            : inner.def.overloads[0]
                    Object.defineProperty(shape, name, {
                        value: schema,
                        enumerable: true,
                        configurable: true,
                        writable: true
                    })
                } else if (inner instanceof ZsImplements) {
                    parents.push(inner.def.implemented)
                } else if (inner instanceof ZsIndexer) {
                    const record = z.record(
                        inner.def.keyType,
                        inner.def.valueType
                    )
                    indexers = indexers ? indexers.and(record) : record
                }
            }
            for (const parent of parents) {
                Object.assign(shape, parent.shape)
            }
            const object = indexers
                ? z.looseObject(shape)
                : z.strictObject(shape)
            return {
                shape,
                implements: parents,
                schema: indexers ? object.and(indexers) : object
            }
        })
    }

    get declarations(): Iterable<Member> {
        return this._declarations
    }

    get shape(): ZsBodyShape<Member> {
        return this._definition.pull().shape as ZsBodyShape<Member>
    }

    get schema(): ZsMonoLike<ZsBodyOutput<Member>> {
        return this._definition.pull().schema as ZsMonoLike<
            ZsBodyOutput<Member>
        >
    }

    get implements(): readonly ZsShapedType[] {
        return this._definition.pull().implements
    }

    [Symbol.iterator]() {
        return this._declarations[Symbol.iterator]()
    }
}
