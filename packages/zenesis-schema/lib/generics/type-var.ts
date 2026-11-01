import { z } from "zod"
import { Ref_SchemaDefOf as ZodTypeAny } from "../core/types"
import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { SchemaSubtypeOf } from "../core/operators"
import { ZsMemberDef } from "../members/common"
import { ZsTypeArg } from "./type-arg"
import type { DeclarationOwners } from "../declarations/common"

export interface ZsTypeVarDef<
    Owner extends DeclarationOwners = DeclarationOwners,
    Name extends string = string,
    Extends extends ZodTypeAny = ZodTypeAny,
    Default extends
        SchemaSubtypeOf<Extends> | null = SchemaSubtypeOf<Extends> | null
> extends ZsMemberDef<Name, ZsMemberKind.TypeVar> {
    readonly type: ZsMemberKind.TypeVar
    readonly name: Name
    readonly extends: Extends
    readonly default: Default
    readonly const: boolean
    readonly variance: ZsTypeVarVariance
    readonly owner: Owner
}

export type ZsTypeVars = [ZsTypeVar, ...ZsTypeVar[]]
export type ZsTypeVarVariance = "" | "in" | "out" | "inout"

export class ZsTypeVar<
    Owner extends DeclarationOwners = DeclarationOwners,
    Name extends string = string,
    Extends extends ZodTypeAny = ZodTypeAny,
    Default extends
        SchemaSubtypeOf<Extends> | null = SchemaSubtypeOf<Extends> | null
> extends ZsStructural<ZsTypeVarDef<Owner, Name, Extends, Default>> {
    readonly name = this.def.name
    readonly arg = ZsTypeArg.create(this)
    default<NewDefault extends SchemaSubtypeOf<Extends> | null>(
        newDefault: NewDefault
    ) {
        return new ZsTypeVar({
            ...this.def,
            default: newDefault
        })
    }
    extends<
        NewExtends extends Default extends NewExtends | null
            ? ZodTypeAny
            : never
    >(
        extends_: NewExtends
    ): ZsTypeVar<
        Owner,
        Name,
        NewExtends,
        Default & (SchemaSubtypeOf<NewExtends> | null)
    >
    extends(extends_: ZodTypeAny) {
        return new ZsTypeVar({
            ...this.def,
            extends: extends_
        })
    }
    static create<Owner extends DeclarationOwners, Name extends string>(
        owner: Owner,
        name: Name
    ) {
        return new ZsTypeVar({
            type: ZsMemberKind.TypeVar,
            owner,
            name,
            const: false,
            extends: z.unknown(),
            default: null,
            variance: ""
        })
    }

    const(flag: boolean) {
        return new ZsTypeVar({
            ...this.def,
            const: flag
        })
    }

    variance(variance: ZsTypeVarVariance) {
        return new ZsTypeVar({
            ...this.def,
            variance
        })
    }
}
