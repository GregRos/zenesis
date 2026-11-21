import { z, ZodOptional, type ZodType } from "zod"
import { ZsMemberKind } from "../_new_2/members/kinds.js"
import { ZsMemberNode, ZsStructural } from "../core/misc-node.js"
import { Access, ZsMemberDef } from "./common.js"
import type { ZsMonoLike } from "../core/mono-type.js"
import { declarationIds } from "../core/id-provider.js"
import { ZsLookup } from "../expressions/lookup.js"

export interface ZsClassMemberDef<Name extends string, ZType extends ZsMonoLike>
    extends ZsMemberDef {
    zsType: ZsMemberKind.Property
    name: Name
    innerType: ZType
    access?: Access
}

/**
 * A property declaration in a class, interface, or object type literal.
 */
export class ZsDeclProperty<
    Name extends string = string,
    Type extends ZsMonoLike = ZsMonoLike
> extends ZsMemberNode<
    z.output<z.ZodObject<{ [K in Name]: Type }>>,
    ZsClassMemberDef<Name, Type>
> {
    get name() {
        return this.def.name
    }

    static create<Name extends string, ZType extends ZsMonoLike>(
        name: Name,
        type: ZType
    ) {
        return new ZsDeclProperty({
            zsType: ZsMemberKind.Property,
            name,
            innerType: type
        })
    }

    access(access: Access) {
        this.def.access = access
        return this
    }
}
