import { ZodOptional } from "zod"
import { ZodKindedAny as ZodTypeAny } from "../core/types"
import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { Access, ZsMemberDef } from "./common"
export interface ZsClassMemberDef<Name extends string, Type extends ZodTypeAny>
    extends ZsMemberDef {
    member: ZsMemberKind.ZsProperty
    access?: Access
    name: Name
    innerType: Type
}

/**
 * A property declaration in a class, interface, or object type literal.
 */
export class ZsDeclProperty<
    Name extends string = string,
    Type extends ZodTypeAny = ZodTypeAny
> extends ZsStructural<ZsClassMemberDef<Name, Type>> {
    readonly scope = "class"

    get name() {
        return this.def.name
    }

    get valueType() {
        return this.def.innerType
    }

    static create<Name extends string, Type extends ZodTypeAny>(
        name: Name,
        type: Type
    ) {
        return new ZsDeclProperty({
            member: ZsMemberKind.ZsProperty,
            access: "public",
            name,
            innerType: type
        })
    }

    optional(): ZsDeclProperty<Name, ZodOptional<Type>> {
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
        return new ZsDeclProperty({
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
