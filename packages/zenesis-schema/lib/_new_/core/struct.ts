import { z } from "zod"
import { declarationIds } from "../../core/id-provider.js"
import { ZsMonoType, type ZsMonoLike } from "../../core/mono-type.js"
import { createReference, type ZsReferenceDef } from "../../core/reference.js"
import { ZsRefKind } from "../../core/ref-kind.js"
import type { ZsDef, ZsShape, $ZsTypeDef } from "../../core/types.js"
import type { $SchemaSubtypeOf } from "../../core/operators.js"
import type { ZsTypeVars } from "../generics/type-vars.js"
import { zenesisError } from "../../errors.js"
import type { ZsBoundMemberBody } from "../members/member-body.js"
import { ZsInstantiation } from "../generics/instantiation.js"
import {
    OriginContextTracker,
    requireOwner,
    type ZsOwnedDeclaration,
    type ZsOwner
} from "./owner.js"
import { createSelfref } from "../../declarations/selfref.js"
import type { ZsModuleDeclarableType } from "../../utils/unions.js"

export interface ZsDeclDef<Struct extends ZsStruct = ZsStruct> {
    readonly zsType: "declaration"
    readonly id: number
    readonly inner: Struct
    readonly owner: ZsOwner
}

export interface ZsNamedDeclDef<Struct extends ZsStruct = ZsStruct>
    extends ZsDeclDef<Struct> {
    readonly name: string
    exported?: boolean
}

export interface ZsTypeBinding<
    Shape extends ZsShape | undefined = ZsShape | undefined
> {
    readonly schema: ZsMonoLike
    readonly shape: Shape
    readonly body?: ZsBoundMemberBody
}

function requireName(name: string): void {
    if (typeof name !== "string") {
        zenesisError({
            code: "declaration/missing-name",
            message: "This entity requires a declaration name."
        })
    }
}

export abstract class ZsStruct<Def> {
    readonly def: Def

    constructor(def: Def) {
        this.def = Object.freeze({ ...def })
        Object.defineProperty(this, "def", {
            writable: false,
            configurable: false
        })
    }
}

export abstract class ZsStructType<
    Type = unknown,
    Shape extends ZsShape | undefined = ZsShape | undefined,
    Def extends ZsDef = ZsDef
> extends ZsStruct<Def> {
    declare readonly __TYPE__: Type
    declare readonly __SHAPE__: Shape

    abstract _bind(
        self: ZsTypeSelfref<this>,
        owner: ZsOwner
    ): ZsTypeBinding<Shape>

    _createSelfref(declaration: ZsDeclareType): ZsTypeSelfref<this> {
        return createSelfref({
            deref: () => declaration
        }) as any
    }
}

export interface ZsMemberStruct {
    readonly def: ZsDef
    readonly __MEMBER_SHAPE__: unknown
    readonly __NAMED_MEMBER__: boolean
}

export type ZsDeclaredMemberShape<
    Struct extends ZsMemberStruct,
    Name extends string
> = Struct extends {
    def: { zsType: "zs_property"; innerType: infer Schema extends ZsMonoLike }
}
    ? z.output<z.ZodObject<{ [Key in Name]: Schema }>>
    : Struct["__NAMED_MEMBER__"] extends true
      ? { [Key in Name]: Struct["__MEMBER_SHAPE__"] }
      : Struct["__MEMBER_SHAPE__"]

export abstract class ZsStructMember<
    Shape = unknown,
    Def extends ZsDef = ZsDef,
    Named extends boolean = boolean
> extends ZsStruct<Def> {
    declare readonly __MEMBER_SHAPE__: Shape
    declare readonly __NAMED_MEMBER__: Named

    protected get _named(): boolean {
        return false
    }

    Declare<Name extends string>(
        ...args: Named extends true
            ? [name: Name, owner?: ZsOwner]
            : [owner?: ZsOwner]
    ): ZsDeclareMember<
        ZsDeclaredMemberShape<this, Name>,
        this,
        Named extends true ? Name : undefined
    > {
        const name = typeof args[0] === "string" ? args[0] : undefined
        if (this._named !== (name !== undefined)) {
            return zenesisError({
                code: "declaration/member-name",
                message: this._named
                    ? "This member requires a declaration name."
                    : "This member cannot have a declaration name."
            })
        }
        const owner = requireOwner(
            typeof args[0] === "string" ? args[1] : args[0]
        )
        const declaration = new ZsDeclareMember<
            ZsDeclaredMemberShape<this, Name>,
            this,
            Named extends true ? Name : undefined
        >({
            zsType: "declaration",
            id: declarationIds.next(),
            inner: this,
            owner,
            name: name as Named extends true ? Name : undefined
        })
        owner._register(declaration)
        return declaration
    }
}

export abstract class ZsStructNamedMember<
    Value = unknown,
    Def extends ZsDef = ZsDef
> extends ZsStructMember<Value, Def, true> {
    protected override get _named(): boolean {
        return true
    }
}

export interface ZsGenericDef<Vars extends ZsTypeVars = ZsTypeVars>
    extends ZsDef {
    readonly vars: Readonly<Vars>
}

export abstract class ZsStructGeneric<
    Type = unknown,
    Vars extends ZsTypeVars = ZsTypeVars,
    Def extends ZsDef = ZsDef
> extends ZsStruct<Def> {
    declare readonly __TYPE__: Type
    abstract readonly vars: Vars
    abstract _bind(
        self: ZsGenericSelfref<this>,
        owner: ZsOwner
    ): ZsTypeBinding<Shape>

    Declare<Name extends string>(name: Name, owner?: ZsOwner) {
        requireName(name)
        const declaration = new ZsDeclareGeneric<Name, this>({
            zsType: "declaration",
            id: declarationIds.next(),
            inner: this,
            name,
            owner: requireOwner(owner),
            exported: false
        })
        declaration.def.owner._register(declaration)
        return declarationz
    }
}

export abstract class ZsStructValue<
    Type = unknown,
    Def extends ZsDef = ZsDef
> extends ZsStruct<Def> {
    declare readonly __TYPE__: Type

    Declare<Name extends string>(name: Name, owner?: ZsOwner) {
        requireName(name)
        const declaration = new ZsDeclareValue<Name, this>({
            zsType: "declaration",
            id: declarationIds.next(),
            inner: this,
            name,
            owner: requireOwner(owner),
            exported: false
        })
        declaration.def.owner._register(declaration)
        return declaration
    }
}

export interface ZsDeclareMemberDef<
    Struct extends ZsStruct,
    Name extends string | undefined = string | undefined
> extends ZsDeclDef<Struct> {
    readonly name: Name
}

export class ZsDeclareMember<
    Shape = unknown,
    Struct extends ZsStruct & ZsMemberStruct = ZsStruct & ZsMemberStruct,
    Name extends string | undefined = string | undefined
> {
    declare readonly __MEMBER_SHAPE__: Shape

    constructor(readonly def: ZsDeclareMemberDef<Struct, Name>) {}

    get name(): Name {
        return this.def.name
    }
}

export type ZsDeclareTypeDef<
    Name extends string,
    Struct extends ZsStructType
> = $ZsTypeDef<ZsNamedDeclDef<Struct> & { readonly name: Name }>

function registerMember(
    members: Map<number, ZsDeclareMember>,
    declaration: ZsOwnedDeclaration
) {
    if (!(declaration instanceof ZsDeclareMember)) {
        return zenesisError({
            code: "declaration/invalid-member",
            message: "A type body can only own declared members."
        })
    }
    if (!members.has(declaration.def.id)) {
        members.set(declaration.def.id, declaration)
    }
}

function requireBody(binding: ZsTypeBinding): ZsBoundMemberBody {
    if (!binding.body) {
        return zenesisError({
            code: "declaration/no-member-body",
            message: "This declaration has no member body."
        })
    }
    return binding.body
}

export class ZsDeclareType<
        Name extends string = string,
        Struct extends ZsStructType = ZsStructType
    >
    extends ZsMonoType<Struct["__TYPE__"], ZsDeclareTypeDef<Name, Struct>>
    implements ZsOwner
{
    private readonly _members = new Map<number, ZsDeclareMember>()
    private readonly _binding: ZsTypeBinding<Struct["__SHAPE__"]>
    readonly self: ZsTypeSelfref<Struct>

    constructor(
        def: Omit<ZsDeclareTypeDef<Name, Struct>, "type"> & { type?: "custom" }
    ) {
        super(def)
        this.self = createReference<
            ZsReferenceDef<ZsDeclareType<string, Struct>>
        >(ZsRefKind.SelfRef, {
            name: def.name,
            text: def.name,
            deref: () => this
        })
        this._binding = OriginContextTracker.run(this, () =>
            def.inner._bind(this.self, this)
        )
    }

    get name(): Name {
        return this.def.name
    }

    get actsLike() {
        return this._binding.schema
    }

    get shape(): Struct["__SHAPE__"] {
        return this._binding.shape
    }

    get body() {
        return requireBody(this._binding)
    }

    _register(declaration: ZsOwnedDeclaration) {
        registerMember(this._members, declaration)
    }
}

export class ZsDeclareGeneric<
    Name extends string = string,
    Struct extends ZsStructGeneric = ZsStructGeneric
> implements ZsOwner
{
    private readonly _members = new Map<number, ZsDeclareMember>()
    readonly binding: ZsTypeBinding<Struct["__SHAPE__"]>
    readonly self: ZsGenericSelfref<Struct>

    constructor(
        readonly def: ZsNamedDeclDef<Struct> & { readonly name: Name }
    ) {
        this.self = createReference<
            ZsReferenceDef<ZsDeclareGeneric<string, Struct>>
        >(ZsRefKind.SelfRef, {
            name: def.name,
            text: def.name,
            deref: () => this
        })
        this.binding = OriginContextTracker.run(this, () =>
            def.inner._bind(this.self, this)
        )
    }

    get name(): Name {
        return this.def.name
    }

    get vars(): Struct["vars"] {
        return this.def.inner.vars
    }

    get shape(): Struct["__SHAPE__"] {
        return this.binding.shape
    }

    get body() {
        return requireBody(this.binding)
    }

    make<
        Args extends readonly ZsMonoLike[] & ZsGenericArguments<Struct["vars"]>
    >(...args: Args): ZsInstantiation<this, Readonly<Args>> {
        return ZsInstantiation.create(this, args)
    }

    _register(declaration: ZsOwnedDeclaration) {
        registerMember(this._members, declaration)
    }
}

export class ZsDeclareValue<
    Name extends string = string,
    Struct extends ZsStructValue = ZsStructValue
> {
    constructor(
        readonly def: ZsNamedDeclDef<Struct> & { readonly name: Name }
    ) {}

    get name(): Name {
        return this.def.name
    }
}

export type ZsTypeSelfref<Struct extends ZsStructType = ZsStructType> =
    ZsDeclareType<string, Struct> &
        ZsReferenceDef<ZsDeclareType<string, Struct>>

export type ZsGenericSelfref<Struct extends ZsStructGeneric = ZsStructGeneric> =
    ZsDeclareGeneric<string, Struct> &
        ZsReferenceDef<ZsDeclareGeneric<string, Struct>>

export type ZsDeclaredSelf = ZsTypeSelfref | ZsGenericSelfref
export type ZsGenericArguments<Vars extends ZsTypeVars> = {
    [Index in keyof Vars]: $SchemaSubtypeOf<Vars[Index]["def"]["extends"]>
}
export type ZsModuleDeclaration =
    | ZsDeclareType
    | ZsDeclareGeneric
    | ZsDeclareValue
export type ZsDeclaration = ZsModuleDeclaration | ZsDeclareMember
export type ZsTypeOf<
    Struct extends ZsStructType | ZsStructGeneric | ZsStructValue
> = Struct["__TYPE__"]
