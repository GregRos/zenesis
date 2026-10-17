import { output, ZodOptional } from "zod"
import { ZsMonoLike } from "../core/mono-type"
import { ZodKindedAny } from "../core/types"
import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { ZsDeclCallSignatures, UnionToIntersection } from "./call-signatures"
import { Access, ZsMemberDef } from "./common"

type MethodSchema<Overloads extends ZsDeclCallSignatures> = ZsMonoLike<
    UnionToIntersection<output<Overloads["def"]["overloads"][number]>>
>

export interface ZsMethodDef<
    Name extends string,
    Overloads extends ZsDeclCallSignatures,
    Optional extends boolean
> extends ZsMemberDef {
    member: ZsMemberKind.ZsMethod
    name: Name
    overloads: Overloads
    optional: Optional
    access?: Access
}

/**
 * A method declaration in a class, interface, or object type literal.
 */
export class ZsDeclMethod<
    Name extends string = string,
    Overloads extends ZsDeclCallSignatures = ZsDeclCallSignatures,
    Optional extends boolean = boolean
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
            .reduce<ZodKindedAny>(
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
