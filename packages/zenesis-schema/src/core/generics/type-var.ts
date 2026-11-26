import { doddlify } from "doddle"
import { z } from "zod"
import { ZsMemberKind } from "../../members/kinds.js"
import { ZsStruct, type ZsStructDef } from "../bases/struct/struct.js"
import type { $SchemaSubtypeOf, $ZsMonoLike } from "../bases/constraints.js"
import { ZsTypeArg } from "./type-arg.js"

export interface ZsTypeVarDef<
    Name extends string = string,
    Extends extends $ZsMonoLike = $ZsMonoLike,
    Default extends $SchemaSubtypeOf<Extends> | null = $SchemaSubtypeOf<Extends> | null
> extends ZsStructDef {
    readonly zsType: ZsMemberKind.TypeVar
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
    Extends extends $ZsMonoLike = $ZsMonoLike,
    Default extends $SchemaSubtypeOf<Extends> | null = $SchemaSubtypeOf<Extends> | null
> extends ZsStruct<ZsTypeVarDef<Name, Extends, Default>> {
    get name() {
        return this.def.name
    }

    @doddlify
    get arg() {
        return ZsTypeArg.create(this)
    }
    default<NewDefault extends $SchemaSubtypeOf<Extends> | null>(newDefault: NewDefault) {
        return new ZsTypeVar({
            ...this.def,
            default: newDefault
        })
    }
    extends<
        NewExtends extends Default extends null
            ? $ZsMonoLike
            : z.infer<Default> extends z.infer<NewExtends>
              ? $ZsMonoLike
              : never
    >(
        extends_: NewExtends
    ): ZsTypeVar<Name, NewExtends, Default & ($SchemaSubtypeOf<NewExtends> | null)>
    extends(extends_: $ZsMonoLike) {
        return new ZsTypeVar({
            ...this.def,
            extends: extends_,
            default: this.def.default as any
        })
    }
    static create<Name extends string>(name: Name) {
        return new ZsTypeVar({
            zsType: ZsMemberKind.TypeVar,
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
