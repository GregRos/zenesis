import { __INTERNAL__, __VALIDATES_LIKE__ } from "../../core/symbols.js"
import type { ZsTypeVar } from "../../core/generics/type-var.js"
import { ZsMonoType } from "../../core/bases/schema/mono-type.js"
import { type $ZsMonoLike } from "../../core/bases/constraints.js"
import type { ZsDef } from "../../core/bases/struct/struct.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import type {
    $Get_GenericSignature,
    $Has_ClassShape,
    $Has_GenericSignature,
    $SchemaSubtypeOf
} from "../../core/bases/constraints.js"
import type { output, z } from "zod"
import { isZsGeneric, type ZsGenericType } from "../../utils/check/is-type.js"

type $MakeArgs<Vars extends ZsTypeVar[]> = [
    ...{
        [I in keyof Vars]: $SchemaSubtypeOf<Vars[I]["def"]["extends"]>
    }
]

export type $MakeFunction<Generic extends $Has_GenericSignature> = <
    Args extends $MakeArgs<$Get_GenericSignature<Generic>["vars"]>
>(
    this: $Has_GenericSignature,
    ...args: Args
) => ZsInstantiation<Generic>

export interface ZsInstantiationDef<
    Generic extends $Has_GenericSignature,
    Args extends z.ZodType[] = z.ZodType[]
> extends ZsDef {
    type: "custom"
    zsType: ZsTypeKind.ZsInstantiation
    generic: Generic
    args: Args
}

export class _ZsInstantiation<
    Generic extends $Has_GenericSignature = $Has_GenericSignature,
    Args extends z.ZodType[] = z.ZodType[]
> extends ZsMonoType<
    Generic[typeof __INTERNAL__]["instanceType"],
    ZsInstantiationDef<Generic, Args>
> {
    protected [__VALIDATES_LIKE__]() {
        return (this.def.generic as any)[__VALIDATES_LIKE__]()
    }

    static create<Generic extends $Has_GenericSignature>(
        generic: Generic,
        args: $ZsMonoLike[]
    ): ZsInstantiation<Generic> {
        return new _ZsInstantiation<Generic>({
            type: "custom",
            zsType: ZsTypeKind.ZsInstantiation,
            generic,
            args
        }) as any
    }
}

export type ZsInstantiation<Generic extends $Has_GenericSignature = $Has_GenericSignature> =
    _ZsInstantiation<Generic> &
        (Generic[typeof __INTERNAL__]["instanceType"] extends $Has_ClassShape<infer Shape>
            ? $Has_ClassShape<Shape>
            : {})

export function isInstantiation(obj: any): obj is ZsInstantiation {
    return obj instanceof _ZsInstantiation
}
