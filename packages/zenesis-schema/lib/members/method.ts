import { output, ZodOptional, type ZodType } from "zod"
import { ZsMonoLike } from "../core/mono-type.js"
import { ZsMemberKind } from "../core/member-kind.js"
import { ZsMemberNode, ZsStructural } from "../core/misc-node.js"
import { ZsDeclCallSignatures } from "./call-signatures.js"
import { Access, ZsMemberDef } from "./common.js"
import type { ZsClassLike, ZsFunctionLike } from "../utils/unions.js"
import { ZsTypeKind, type AnyTypeKind } from "../core/type-kind.js"
import type { UnionToIntersection } from "../utils/type-manipulation.js"
import type { getOverloadSignature, ZsOverloads } from "../core/types.js"

export interface ZsMethodDef<
    Name extends string = string,
    Overloads extends ZsOverloads = ZsOverloads,
    Optional extends boolean = boolean
> extends ZsMemberDef {
    zsType: ZsMemberKind.Method
    name: Name
    overloads: Overloads
    optional: Optional
    access?: Access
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
    Optional extends boolean = boolean
> extends ZsMemberNode<
    Optional extends true
        ? { [K in Name]?: getOverloadSignature<Overloads> | undefined }
        : { [K in Name]: getOverloadSignature<Overloads> },
    ZsMethodDef<Name, Overloads, Optional>
> {
    get name() {
        return this.def.name
    }

    static create<Name extends string, Overloads extends ZsFunctionLike[]>(
        name: Name,
        overloads: Overloads
    ) {
        return new ZsDeclMethod({
            zsType: ZsMemberKind.Method,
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
        return new ZsDeclMethod<Name, Overloads, Optional>({
            ...this.def,
            access
        })
    }
}
