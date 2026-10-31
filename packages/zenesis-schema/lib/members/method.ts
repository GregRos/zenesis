import { output, ZodOptional, type ZodType } from "zod"
import { ZsMonoLike } from "../core/mono-type"
import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { ZsDeclCallSignatures } from "./call-signatures"
import { Access, ZsMemberDef, type MemberOwners } from "./common"
import type { ZsClassLike, ZsFunctionLike } from "../utils/unions"
import { ZsTypeKind, type AnyTypeKind } from "../core/type-kind"
import type { UnionToIntersection } from "../utils/type-manipulation"
import type { getOverloadSignature, ZsOverloads } from "../core/types"

export interface ZsMethodDef<
    Name extends string = string,
    Overloads extends ZsOverloads = ZsOverloads,
    Optional extends boolean = boolean,
    Owner extends MemberOwners = MemberOwners
> extends ZsMemberDef<Owner> {
    declType: ZsMemberKind.Method
    name: Name
    overloads: Overloads
    optional: Optional
    access?: Access
    owner: Owner
}
type MethodSchema<Overloads extends ZsFunctionLike> = ZsMonoLike<
    UnionToIntersection<output<Overloads>>
>
/**
 * A method declaration in a class, interface, or object type literal.
 */
export class ZsDeclMethod<
    Name extends string = string,
    Overloads extends ZsOverloads = ZsOverloads,
    Optional extends boolean = boolean,
    Owner extends MemberOwners = MemberOwners
> extends ZsStructural<ZsMethodDef<Name, Overloads, Optional, Owner>> {
    __SIGNATURE__!: getOverloadSignature<Overloads>

    get name() {
        return this.def.name
    }

    static create<
        Owner extends MemberOwners,
        Name extends string,
        Overloads extends ZsFunctionLike[]
    >(owner: Owner, name: Name, overloads: Overloads) {
        return new ZsDeclMethod({
            declType: ZsMemberKind.Method,
            name,
            overloads,
            optional: false,
            access: "public",
            owner: owner
        })
    }

    optional(): ZsDeclMethod<Name, Overloads, true, Owner> {
        return new ZsDeclMethod({
            ...this.def,
            optional: true
        })
    }

    access(access: Access) {
        return new ZsDeclMethod<Name, Overloads, Optional, Owner>({
            ...this.def,
            access
        })
    }
}
