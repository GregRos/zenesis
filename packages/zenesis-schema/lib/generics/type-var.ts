import { z } from "zod"
import { ZodKindedAny as ZodTypeAny } from "../core/types"
import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { SchemaSubtypeOf } from "../core/operators"
import { ZsMemberDef } from "../members/common"
import { ZsTypeArg } from "./type-arg"

export interface ZsTypeVarDef<
    Name extends string = string,
    Extends extends ZodTypeAny = ZodTypeAny,
    Default extends
        SchemaSubtypeOf<Extends> | null = SchemaSubtypeOf<Extends> | null
> extends ZsMemberDef {
    readonly member: ZsMemberKind.ZsTypeVar
    readonly name: Name
    readonly extends: Extends
    readonly default: Default
    readonly const: boolean
    readonly variance: ZsTypeVarVariance
}

export type ZsTypeVars = [ZsTypeVar, ...ZsTypeVar[]]
export type ZsTypeVarVariance = "" | "in" | "out" | "inout"

export class ZsTypeVar<
    Name extends string = string,
    Extends extends ZodTypeAny = ZodTypeAny,
    Default extends
        SchemaSubtypeOf<Extends> | null = SchemaSubtypeOf<Extends> | null
> extends ZsStructural<ZsTypeVarDef<Name, Extends, Default>> {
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
    static create<Name extends string>(name: Name) {
        return new ZsTypeVar({
            member: ZsMemberKind.ZsTypeVar,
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
