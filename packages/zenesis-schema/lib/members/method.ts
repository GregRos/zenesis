import { output, ZodOptional } from "zod"
import { ZsMonoLike } from "../core/mono-type"
import { ZodSchemaOf } from "../core/types"
import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { ZsDeclCallSignatures, UnionToIntersection } from "./call-signatures"
import { Access, ZsMemberDef, type MemberOwners } from "./common"
import type { ZsClassLike } from "../utils/unions"
import { ZsTypeKind, type AnyTypeKind } from "../core/type-kind"
import {MergeDeep, SimplifyDeep} from "type-fest"

export interface ZsMethodDef<
    Name extends string = string,
    Overloads extends ZsDeclCallSignatures = ZsDeclCallSignatures,
    Optional extends boolean = boolean,
    Owner extends MemberOwners = MemberOwners
> extends ZsMemberDef<Owner> {
    member: ZsMemberKind.ZsMethod
    name: Name
    overloads: Overloads
    optional: Optional
    access?: Access
}

export type ZsDeclMethod_<Def extends ZsMethodDef> = {
    def: Def
}

class _ZsDeclMethod {
    constructor(public def: ZsMethodDef) {}
    valueType() {
        const functions = this.def.overloads.def.overloads
        const type = functions
            .slice(1)
            .reduce<ZodSchemaOf>((schema, fn) => schema.and(fn), functions[0])
        return this.def.optional ? type.optional() : type
    }
    optional() {
        return new _ZsDeclMethod({
            ...this.def,
            optional: true
        })
    }
    access(access: Access) {
        if (this.def.owner.type !== ZsTypeKind.ZsClass) {
            throw new Error(
                "Access modifier can only be set for methods owned by a class"
            )
        }
        return new _ZsDeclMethod({
            ...this.def,
            access
        })
    }
}
export type Replace<Target, Overwrite> = Omit<
    Target,
    keyof Overwrite
> & { [K in keyof Overwrite]: Overwrite[K] }

export type DeepReplace<Target, Overwrite> = {
    [K in keyof Target]: K extends keyof Overwrite
        ? Target[K] extends object
            ? DeepReplace<Target[K], Overwrite[K]>
            : Overwrite[K]
        : Target[K]
}
interface _ZsCommonMethod<Def extends ZsMethodDef> {
    def: Def

    optional(): DeepReplace<this, { def: { optional: true } }>
    nonoptional(): DeepReplace<this, { def: { optional: false } }>
}
export interface ZsClassMethod<Def extends ZsMethodDef>
    extends _ZsCommonMethod<Def> {
    access<A extends Access>(access: A): DeepReplace<this, { def: { access: A } }>
}

declare let a: ZsClassMethod<ZsMethodDef<"x">>

const b = a.access("public").access("private")

export function ZsDeclMethod<
    Def extends ZsMethodDef<string, ZsDeclCallSignatures, boolean, ZodSchemaOf<ZsTypeKind.ZsClass>
>(def: Def): ZsDeclMethod_<Def>
export function ZsDeclMethod<Def extends ZsMethodDef>(
    def: Def
): ZsDeclMethod_<Def> {
    return {
        def,
        optional() {
            return new ZsDeclMethod({
                ...this.def,
                optional: true
            })
        }
    } as ZsDeclMethod_<Def>
}

/**
 * A method declaration in a class, interface, or object type literal.
 */
export class ZsDeclMethod<
    Name extends string = string,
    Overloads extends ZsDeclCallSignatures = ZsDeclCallSignatures,
    Optional extends boolean = boolean,
    Owner extends ZsClassLike = ZsClassLike
> extends ZsStructural<ZsMethodDef<Name, Overloads, Optional>> {
    readonly scope = "class"

    get name() {
        return this.def.name
    }

    get valueType(): Optional extends true
        ? ZodOptional<MethodSchema<Overloads>>
        : MethodSchema<Overloads> {
        const functions = this.def.overloads.def.overloads
        const type = functions
            .slice(1)
            .reduce<ZodSchemaOf>(
                (schema, fn) => schema.and(fn),
                functions[0]
            ) as MethodSchema<Overloads>
        return (
            this.def.optional ? type.optional() : type
        ) as Optional extends true
            ? ZodOptional<MethodSchema<Overloads>>
            : MethodSchema<Overloads>
    }

    static create<Name extends string, Overloads extends ZsDeclCallSignatures>(
        name: Name,
        overloads: Overloads
    ) {
        return new ZsDeclMethod({
            member: ZsMemberKind.ZsMethod,
            name,
            overloads,
            optional: false,
            access: "public"
        })
    }

    optional(): ZsDeclMethod<Name, Overloads, true> {
        return new ZsDeclMethod({
            ...this.def,
            optional: true
        })
    }

    access(access: Access) {
        return new ZsDeclMethod({
            ...this.def,
            access
        })
    }
}
