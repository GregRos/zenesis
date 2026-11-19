import { z } from "zod"
import { ZsStruct } from "../_new_/core/struct.js"
import { ZsMemberKind } from "../core/member-kind.js"
import type { ZsDef } from "../core/types.js"
import {
    zenesisError,
    ZsFunction,
    type $OverloadSignature,
    type Access,
    type ZsMonoLike,
    type ZsOverloads
} from "../index.js"
import {
    OriginContextTracker,
    REGISTER,
    type ZsOwner
} from "../_new_/core/owner.js"

export const MEMBER_SHAPE = Symbol("__MEMBER_SHAPE__")

export interface ZsMemberShaped<Shape extends object = object> {
    [MEMBER_SHAPE]: Shape
}
export type $MemberShape<T extends ZsMemberShaped> = T[typeof MEMBER_SHAPE]
type _PropertyShape<
    Name extends string,
    Type extends ZsMonoLike,
    Readonly extends "readonly" | "mutable",
    Optional extends "optional" | "required"
> = Readonly extends "readonly"
    ? Optional extends "optional"
        ? { readonly [K in Name]?: Type }
        : { readonly [K in Name]: Type }
    : Optional extends "optional"
      ? { [K in Name]?: Type }
      : { [K in Name]: Type }

export interface ZsPropertyAttrs<
    Type extends ZsMonoLike = ZsMonoLike,
    Readonly extends "readonly" | "mutable" = "readonly" | "mutable",
    Optional extends "optional" | "required" = "optional" | "required"
> {
    type: Type
    readonly: Readonly
    optional: Optional
    access: Access
}

function fromReadonlyBoolean<NewReadonly extends boolean>(
    readonly?: NewReadonly
): NewReadonly extends true ? "readonly" : "mutable" {
    return (readonly ? "readonly" : "mutable") as any
}
function fromOptionalBoolean<NewOptional extends boolean>(
    optional?: NewOptional
): NewOptional extends true ? "optional" : "required" {
    return (optional ? "optional" : "required") as any
}

export abstract class ZsBuilder<Attrs, Extras = ZsBaseExtras> {
    protected _extras: Partial<Extras & ZsBaseExtras>
    constructor(
        protected _attrs: Attrs,
        _extras?: Extras & ZsBaseExtras
    ) {
        this._extras = _extras ?? {}
    }

    protected _requireDefaultOwner() {
        return (
            this._extras.owner ??
            OriginContextTracker.current ??
            zenesisError({
                code: "declaration/missing-owner",
                message: "No owner context available."
            })
        )
    }

    protected _withExtras(extras: { description?: string }): this {
        return new (this.constructor as any)(this._attrs, extras)
    }
}

export interface ZsBaseExtras {
    description?: string
    owner?: ZsOwner
}
export class ZsPropertyBuilder<
    Type extends ZsMonoLike,
    Readonly extends "readonly" | "mutable",
    Optional extends "optional" | "required"
> extends ZsBuilder<ZsPropertyAttrs<Type, Readonly, Optional>> {
    _withAttrs<
        Type extends ZsMonoLike,
        Readonly extends "readonly" | "mutable",
        Optional extends "optional" | "required"
    >(attrs: ZsPropertyAttrs<Type, Readonly, Optional>) {
        return new ZsPropertyBuilder(attrs, this._extras)
    }

    static create<Type extends ZsMonoLike>(type: Type) {
        return new ZsPropertyBuilder({
            type: type,
            readonly: "mutable",
            optional: "required",
            access: "public"
        })
    }

    optional<NewOptional extends boolean = true>(optional?: NewOptional) {
        return this._withAttrs({
            ...this._attrs,
            optional: fromOptionalBoolean(optional)
        })
    }
    access<NewAccess extends Access>(access: NewAccess) {
        return this._withAttrs({
            ...this._attrs,
            access: access
        })
    }
    readonly<NewReadonly extends boolean = true>(readonly?: NewReadonly) {
        return this._withAttrs({
            ...this._attrs,
            readonly: fromReadonlyBoolean(readonly)
        })
    }
    describe(description: string) {
        return this._withExtras({
            ...this._extras,
            description
        })
    }
    Declare<Name extends string>(
        name: Name,
        owner?: ZsOwner
    ): ZsProperty<Name, Type, Readonly, Optional> {
        return new ZsProperty<Name, Type, Readonly, Optional>({
            ...this._attrs,
            ...this._extras,
            zsType: ZsMemberKind.Property,
            owner: owner ?? this._requireDefaultOwner(),
            name: name
        })
    }
}

export interface ZsPropertyDef<Name extends string>
    extends ZsOwnedStructDef,
        ZsPropertyAttrs {
    zsType: ZsMemberKind.Property
    name: Name
}
export interface ZsStructDef extends ZsDef {
    description?: string
}
export interface ZsOwnedStructDef extends ZsStructDef {
    owner: ZsOwner
}
export class ZsOwnedStruct<
    Def extends ZsOwnedStructDef = ZsOwnedStructDef
> extends ZsStruct<Def & { id: string }> {
    constructor(def: Def) {
        super(def as any)
        this.def.id = def.owner[REGISTER](this)
    }
}
export class ZsProperty<
    Name extends string = string,
    Type extends ZsMonoLike = ZsMonoLike,
    Readonly extends "readonly" | "mutable" = "readonly" | "mutable",
    Optional extends "optional" | "required" = "optional" | "required"
> extends ZsOwnedStruct<ZsPropertyDef<Name>> {
    declare __MEMBER_SHAPE__: _PropertyShape<Name, Type, Readonly, Optional>

    static create<ZType extends ZsMonoLike>(schema: ZType) {
        return new ZsPropertyBuilder<ZType, "mutable", "required">(
            {
                access: "",
                optional: "required",
                readonly: "mutable",
                type: schema
            },
            {}
        )
    }
}

export interface ZsMethodAttrs<
    Overloads extends ZsOverloads = ZsOverloads,
    Optional extends "optional" | "required" = "optional" | "required"
> {
    optional: Optional
    access: Access
    overloads: Overloads
}

export class ZsMethodBuilder<
    Overloads extends ZsOverloads,
    Optional extends "optional" | "required"
> extends ZsBuilder<ZsMethodAttrs<Overloads, Optional>> {
    private _withAttrs<
        Overloads extends ZsOverloads,
        Optional extends "optional" | "required"
    >(attrs: ZsMethodAttrs<Overloads, Optional>) {
        return new ZsMethodBuilder<Overloads, Optional>(attrs, this._extras)
    }
    optional<NewOptional extends boolean = true>(optional?: NewOptional) {
        return this._withAttrs({
            ...this._attrs,
            optional: fromOptionalBoolean(optional)
        })
    }
    static create<const Overloads extends ZsOverloads>(overloads: Overloads) {
        return new ZsMethodBuilder<Overloads, "required">(
            {
                optional: "required",
                access: "",
                overloads: overloads
            },
            {}
        )
    }
    describe(description: string) {
        return this._withExtras({ description })
    }
    access<AccessType extends Access>(access: AccessType) {
        return this._withAttrs({
            ...this._attrs,
            access: access
        })
    }
    overloads<const MoreOverloads extends ZsOverloads>(
        moreOverloads: MoreOverloads
    ) {
        return this._withAttrs({
            ...this._attrs,
            overloads: [...this._attrs.overloads, ...moreOverloads] as const
        })
    }
    Declare<Name extends string>(
        name: Name,
        owner?: ZsOwner
    ): ZsMethod<Name, Overloads, Optional> {
        return new ZsMethod<Name, Overloads, Optional>({
            zsType: ZsMemberKind.Method,
            ...this._attrs,
            ...this._extras,
            name: name,
            owner: owner ?? this._requireDefaultOwner()
        })
    }
}

export interface ZsMethodDef<
    Name extends string,
    Overloads extends ZsOverloads,
    Optional extends "optional" | "required"
> extends ZsMethodAttrs<Overloads, Optional>,
        ZsOwnedStructDef {
    zsType: ZsMemberKind.Method
    name: Name
}

export class ZsMethod<
    Name extends string,
    Overloads extends ZsOverloads = ZsOverloads,
    Optional extends "optional" | "required" = "optional" | "required"
> extends ZsOwnedStruct<ZsMethodDef<Name, Overloads, Optional>> {
    declare __MEMBER_SHAPE__: _PropertyShape<
        Name,
        ZsMonoLike<$OverloadSignature<Overloads>>,
        "mutable",
        Optional
    >

    static create<const Overloads extends ZsOverloads>(overloads: Overloads) {
        return new ZsMethodBuilder<Overloads, "required">(
            {
                optional: "required",
                access: "",
                overloads: overloads
            },
            {}
        )
    }
}

const m = ZsMethod.create([
    ZsFunction.create().args(z.string()).returns(z.number()),
    ZsFunction.create().args(z.number()).returns(z.string())
])
    .optional()
    .Declare("dsfsdfd")
