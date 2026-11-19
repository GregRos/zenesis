import { doddlify, seq } from "doddle"
import { REGISTER, type ZsOwner } from "../_new_/core/owner.js"
import { ZsStruct } from "../_new_/core/struct.js"
import { ZsMonoType, type ZsMonoLike } from "../core/mono-type.js"
import type { UnionToIntersection } from "../utils/type-manipulation.js"
import {
    ZsBuilder,
    ZsBaseExtras,
    ZsOwnedStruct,
    type ZsOwnedStructDef,
    type ZsMemberShaped,
    type $MemberShape,
    ZsMethodBuilder,
    ZsPropertyBuilder
} from "./members.js"
import { ZsTypeKind } from "../core/type-kind.js"
import type {
    $CombineClassShapes,
    $SchemaSubtypeOf
} from "../core/operators.js"
import type { $FullMemberBodyShape } from "../declarations/classlike/class-body.js"
import { isFunction } from "what-are-you"
import type { ZsOverloads, ZsTypeVar } from "../_new_/index.js"
import type { AnyZodTuple } from "zod/v3"

const CLASS_SHAPE = Symbol("__CLASS_SHAPE__")
export interface ZsClassShaped {
    [CLASS_SHAPE]: any
}
export type $ClassShape<T extends ZsClassShaped> = T[typeof CLASS_SHAPE]
export type MemberProducer<
    Selfref = any,
    Members extends ZsMemberShaped = ZsMemberShaped
> = (self: Selfref) => Iterable<Members>
export interface MemberProvider<Selfref, Members extends ZsMemberShaped> {
    provide(self: Selfref): ZsMemberProviderResult<Members, any>
}
export interface ZsMemberProviderResult<Members extends ZsMemberShaped, Shape> {
    members: Iterable<Members>
    schema: ZsMonoLike<Shape>
}
export interface ZsClassBodyDef<Selfref, Members extends ZsMemberShaped> {
    produce: MemberProducer<Selfref, Members>
}
export class ZsMemberProvider<
    Selfref,
    Members extends ZsMemberShaped = ZsMemberShaped
> extends ZsStruct<ZsClassBodyDef<Selfref, Members>> {
    static create<Selfref, Members extends ZsMemberShaped>(
        body:
            | MemberProducer<Selfref, Members>
            | ZsMemberProvider<Selfref, Members>
    ) {
        body = isFunction(body) ? body : body.def.produce
        return new ZsMemberProvider({
            produce: body
        })
    }
    declare [CLASS_SHAPE]: UnionToIntersection<$MemberShape<Members>>
    unmap<NewSelfref>(unprojection: (self: NewSelfref) => Selfref) {
        return new ZsMemberProvider({
            produce: (self: NewSelfref) => this.def.produce(unprojection(self))
        })
    }
    [REGISTER](member: Members) {}
    private _toSchema(
        members: Iterable<Members>
    ): ZsMonoLike<$ClassShape<this>> {
        return null!
    }
    provide(self: Selfref): ZsMemberProviderResult<Members, $ClassShape<this>> {
        const members = seq(this.def.produce(self)).cache()
        return {
            members,
            schema: this._toSchema(members)
        }
    }
    add<NewMembers extends ZsMemberShaped>(
        moreMembers:
            | MemberProducer<Selfref, NewMembers>
            | MemberProvider<Selfref, NewMembers>
    ) {
        return new ZsMemberProvider({
            ...this.def,
            produce: (selfref: Selfref) =>
                seq(this.def.produce(selfref)).concat(
                    typeof moreMembers === "function"
                        ? moreMembers(selfref)
                        : moreMembers.provide(selfref).members
                )
        })
    }
}

export interface ZsClassAttrs {
    members: ZsMemberProvider<ZsClass>
    abstract: boolean
    parent: ZsClassShaped | null
}

export class ZsClassBuilder<
    Attrs extends ZsClassAttrs
> extends ZsBuilder<Attrs> {
    _withAttrs<NewAttrs extends Attrs>(attrs: NewAttrs) {
        return new ZsClassBuilder(attrs, this._extras)
    }
    abstract<Abstract extends boolean>(value: Abstract) {
        return this._withAttrs({ ...this._attrs, abstract: value })
    }
    extends<NewParent extends ZsClassShaped | null>(value: NewParent) {
        return this._withAttrs({ ...this._attrs, parent: value })
    }
    add<NewMembers extends ZsMemberShaped>(
        moreMembers:
            | MemberProducer<ZsClass, NewMembers>
            | MemberProvider<ZsClass, NewMembers>
    ) {
        return this._withAttrs({
            ...this._attrs,
            members: this._attrs.members.add(moreMembers)
        })
    }

    Declare<Name extends string>(name: Name, owner?: ZsOwner) {
        return new ZsClass({
            name: name,
            ...this._attrs,
            ...this._extras,
            zsType: ZsTypeKind.ZsClass,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}

export interface ZsClassDef<
    Name extends string = string,
    Attrs extends ZsClassAttrs = ZsClassAttrs
> extends ZsOwnedStructDef,
        ZsClassAttrs {}

type $PropertyKey = $SchemaSubtypeOf<ZsMonoLike<PropertyKey>>
export class MemberFactory<Self extends ZsClassShaped> {
    constructor(readonly self: Self) {}
    method<Overloads extends ZsOverloads>(overloads: Overloads) {
        return ZsMethodBuilder.create(overloads)
    }
    property<Type extends ZsMonoLike>(type: Type) {
        return ZsPropertyBuilder.create(type)
    }
    indexer<Key extends $PropertyKey, Value extends ZsMonoLike>(
        key: Key,
        value: Value
    ) {
        // ZsIndexerBuilder.create(key, value)
    }
    call<Overloads extends ZsOverloads>(overloads: Overloads) {
        // ZsCallBuilder.create(overloads)
    }
    construct<Overloads extends ZsOverloads>(overloads: Overloads) {
        // ZsConstructBuilder.create(overloads)
    }
    classConstructor<Args extends AnyZodTuple[]>(overloads: ZsOverloads) {
        // ZsConstructorBuilder.create(overloads)
    }
}

interface A {
    readonly [a: string]: number
}
export class ZsIndexerBuilder {
    // readonly(boolean)
    // key(keyType)
    // value(valueType)
    // Declare(): ZsIndexer
}
export class ZsCallBuilder {
    // add(ZsOverloads)
    // Declare(): ZsCall
}
export class ZsConstructorBuilder {
    // add(ZsArgs)
    // access(Access)
    // Declare(): ZsConstructor
}
export class ZsClass<
    Name extends string = string,
    Attrs extends ZsClassAttrs = ZsClassAttrs
> extends ZsMonoType<
    $ClassShape<Attrs["members"]>,
    ZsClassDef<Name, Attrs> & { type: "custom" }
> {
    declare [CLASS_SHAPE]: $ClassShape<Attrs["members"]>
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
                parent: this as ZsClass<Name, Attrs>
            },
            {}
        )
    }

    static create<Members extends ZsMemberShaped>(
        body: MemberProducer<MemberFactory<ZsClass>, Members>
    ) {
        const base = ZsMemberProvider.create(body)
        const unmapped = base.unmap(
            (selfref: ZsClass) => new MemberFactory(selfref)
        )
        return new ZsClassBuilder({
            abstract: false,
            members: unmapped,
            parent: null
        })
    }
}

export interface GenericAttrs {
    vars: ZsTypeVar[]
}
export class ZsGenericBuilder<
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> extends ZsBuilder<GenericAttrs> {
    where<Name extends string, TypeVar2>(
        name: Name,
        transform: (x: Extract<Vars, { name: Name }>) => TypeVar2
    ) {
        return
    }
}

export interface ZsGenericClassAttrs extends ZsClassAttrs {
    vars: ZsTypeVar[]
}
export interface ZsGenericClassDef extends ZsClassDef, ZsGenericClassAttrs {}
export class ZsGenericClassBuilder<
    Attrs extends ZsGenericClassAttrs = ZsGenericClassAttrs
> extends ZsBuilder<Attrs> {}
