import { z } from "zod"
import { ZsMemberKind } from "../core/member-kind.js"
import { ZsStructural } from "../core/misc-node.js"
import { $SchemaSubtypeOf } from "../core/operators.js"
import { ZsMemberDef } from "../members/common.js"
import { ZsTypeArg } from "./type-arg.js"
import type { ZsMonoLike } from "../core/mono-type.js"
import { declarationIds } from "../core/id-provider.js"

export interface ZsTypeVarDef<
    Name extends string = string,
    Extends extends ZsMonoLike = ZsMonoLike,
    Default extends
        $SchemaSubtypeOf<Extends> | null = $SchemaSubtypeOf<Extends> | null
> extends ZsMemberDef {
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
    Extends extends ZsMonoLike = ZsMonoLike,
    Default extends
        $SchemaSubtypeOf<Extends> | null = $SchemaSubtypeOf<Extends> | null
> extends ZsStructural<ZsTypeVarDef<Name, Extends, Default>> {
    readonly name = this.def.name
    readonly arg = ZsTypeArg.create(this)
    default<NewDefault extends $SchemaSubtypeOf<Extends> | null>(
        newDefault: NewDefault
    ) {
        return new ZsTypeVar({
            ...this.def,
            default: newDefault
        })
    }
    extends<
        NewExtends extends Default extends null
            ? ZsMonoLike
            : z.infer<Default> extends z.infer<NewExtends>
              ? ZsMonoLike
              : never
    >(
        extends_: NewExtends
    ): ZsTypeVar<
        Name,
        NewExtends,
        Default & ($SchemaSubtypeOf<NewExtends> | null)
    >
    extends(extends_: ZsMonoLike) {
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

/*
.Property({
    name: "Hello",
    type: ...,
    access: "public",
    optional: true,
})

.Method("Method", [
    ...
]).readonly().access("public")



.forall("T").where(T => T.default(z.string()))
.Property("Hello", zs.string())
.Method("Method", [
    ...
], {
})
.Interface("Hello", {
    extends: [A, B, C],
    members$() {
        yield this.Property("Hello", z.string()).readonly().optional()
        yield this.Call(
            zs.function().args(...)
        )
        yield this.Extends(A, B)

    }
})

.Class("Hello", {
    extends: A,
    implements: [...],
    abstract: true,
    *members$() {
        
    }
})

*/
