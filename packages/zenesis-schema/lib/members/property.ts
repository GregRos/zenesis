import { ZodOptional, type z, type ZodType } from "zod"
import { ZsMemberKind } from "../core/member-kind"
import {
    ZsStructural,
    type ZsDeclaration,
    type ZsMemberNode
} from "../core/misc-node"
import { Access, ZsMemberDef } from "./common"
import type { ZsMonoLike } from "../core/mono-type"
export interface ZsClassMemberDef<
    Owner extends ZsDeclaration,
    Name extends string,
    Type
> extends ZsMemberDef {
    memberType: ZsMemberKind.Property
    access?: Access
    name: Name
    innerType: ZsMonoLike<Type>
    owner: Owner
}

/**
 * A property declaration in a class, interface, or object type literal.
 */
export class ZsDeclProperty<
    Owner extends ZsDeclaration = ZsDeclaration,
    Name extends string = string,
    Type = any
> extends ZsStructural<ZsClassMemberDef<Owner, Name, Type>> {
    declare __VALUE_TYPE__: Type
    get name() {
        return this.def.name
    }

    static create<Owner extends ZsDeclaration, Name extends string, Type>(
        owner: Owner,
        name: Name,
        type: ZsMonoLike<Type>
    ) {
        return new ZsDeclProperty({
            memberType: ZsMemberKind.Property,
            access: "public",
            name,
            innerType: type,
            owner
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
        return new ZsDeclProperty<Owner, Name, Type>({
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
