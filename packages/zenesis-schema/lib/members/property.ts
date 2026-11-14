import { ZodOptional, type z, type ZodType } from "zod"
import { ZsMemberKind } from "../core/member-kind.js"
import { ZsMemberNode, ZsStructural } from "../core/misc-node.js"
import { Access, ZsMemberDef } from "./common.js"
import type { ZsMonoLike } from "../core/mono-type.js"
export interface ZsClassMemberDef<Name extends string, ZType extends ZsMonoLike>
    extends ZsMemberDef {
    zsType: ZsMemberKind.Property
    access?: Access
    name: Name
    innerType: ZType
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
            access: "public",
            name,
            innerType: type
        })
    }

    optional() {
        return new ZsDeclProperty({
            ...this.def,
            innerType: this.def.innerType.optional()
        })
    }

    /**
     * ⚠️ Access modifiers only work for class properties
     * @param access
     * @returns
     */
    access<V extends Access>(access: V) {
        return new ZsDeclProperty<Name, Type>({
            ...this.def,
            access: access
        })
    }

    readonly() {
        return new ZsDeclProperty({
            ...this.def,
            innerType: this.def.innerType.readonly()
        })
    }
}
