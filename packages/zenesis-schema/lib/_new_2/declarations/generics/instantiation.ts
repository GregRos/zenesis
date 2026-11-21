import type { ZsTypeVar } from "../../../generics/type-var.js"
import type { __INTERNAL__ } from "../../bases/struct.js"
import { ZsMonoType, type ZsMonoLike } from "../../../core/mono-type.js"
import type { ZsDef } from "../../../core/types.js"
import { ZsTypeKind } from "../../../core/type-kind.js"
import type { $SchemaSubtypeOf } from "../../../core/operators.js"
import type { output, z } from "zod"

type MakeArgs<Vars extends ZsTypeVar[]> = [
    ...{
        [I in keyof Vars]: $SchemaSubtypeOf<Vars[I]["def"]["extends"]>
    }
]

export type $MakeFunction<Generic extends GenericTypeLike> = <
    Args extends MakeArgs<Generic[typeof __INTERNAL__]["vars"]>
>(
    ...args: Args
) => ZsInstantiation<Generic, Args>

export interface ZsInstantiationDef<
    Generic extends GenericTypeLike,
    Args extends z.ZodType[] = z.ZodType[]
> extends ZsDef {
    type: "custom"
    zsType: ZsTypeKind.ZsInstantiation
    generic: Generic
    args: Args
}

export class _ZsInstantiation<
    Generic extends GenericTypeLike = GenericTypeLike,
    Args extends z.ZodType[] = z.ZodType[]
> extends ZsMonoType<
    output<Generic["instanceSchema"]>,
    ZsInstantiationDef<Generic, Args>
> {
    get actsLike() {
        return this.def.generic.instanceSchema
    }

    static create<Generic extends GenericTypeLike, Args extends z.ZodType[]>(
        generic: Generic,
        args: Args
    ): ZsInstantiation<Generic, Args> {
        return new _ZsInstantiation<Generic, Args>({
            type: "custom",
            zsType: ZsTypeKind.ZsInstantiation,
            generic,
            args
        }) as ZsInstantiation<Generic, Args>
    }
}

export interface GenericTypeLike {
    [__INTERNAL__]: {
        vars: ZsTypeVar[]
        instanceType: any
    }
    readonly instanceSchema: ZsMonoLike
}

export type ZsInstantiation<
    Generic extends GenericTypeLike,
    Args extends z.ZodType[] = z.ZodType[]
> = _ZsInstantiation<Generic, Args> &
    Omit<
        Generic["instanceSchema"],
        keyof _ZsInstantiation<Generic, Args>
    > &
    (Generic extends {
        [__INTERNAL__]: { classShape: true }
    }
        ? {
              [__INTERNAL__]: {
                  classShape: Generic[typeof __INTERNAL__]["classShape"]
              }
          }
        : {})
