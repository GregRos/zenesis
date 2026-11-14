import { output, ZodOptional, type ZodType, z } from "zod"
import { declarationIds } from "../core/id-provider.js"
import { ZsMonoLike } from "../core/mono-type.js"
import { ZsMemberKind } from "../core/member-kind.js"
import { ZsMemberNode, ZsStructural } from "../core/misc-node.js"
import { ZsCall } from "./call-signatures.js"
import { Access, ZsMemberDef } from "./common.js"
import type { ZsClassLike, ZsFunctionLike } from "../utils/unions.js"
import { ZsTypeKind, type AnyTypeKind } from "../core/type-kind.js"
import type { UnionToIntersection } from "../utils/type-manipulation.js"
import type { getOverloadSignature, ZsOverloads } from "../core/types.js"
import { ZsLookup } from "../index.js"

export interface ZsMethodDef<
    Name extends string = string,
    Overloads extends ZsOverloads = ZsOverloads
> extends ZsMemberDef {
    zsType: ZsMemberKind.Method
    name: Name
    overloads: Overloads
    access?: Access
}

type getMethodShape<Name extends string, Overloads extends ZsOverloads> = {
    [K in Name]: getOverloadSignature<Overloads>
}

/**
 * A method declaration in a class, interface, or object type literal.
 */
export class ZsDeclMethod<
    Name extends string = string,
    Overloads extends ZsOverloads = ZsOverloads
> extends ZsMemberNode<
    getMethodShape<Name, Overloads>,
    ZsMethodDef<Name, Overloads>
> {
    get name() {
        return this.def.name
    }

    static create<Name extends string, Overloads extends ZsOverloads>(
        name: Name,
        overloads: Overloads
    ) {
        return new ZsDeclMethod({
            zsType: ZsMemberKind.Method,
            name,
            overloads
        })
    }

    access(access: Access) {
        this.def.access = access
        return this
    }
}
