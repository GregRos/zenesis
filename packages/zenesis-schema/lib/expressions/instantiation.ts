import type { ZsTypeVar } from "../core/generics/type-var.js"
import { ZsMonoType } from "../core/bases/mono-type.js"
import { type $ZsMonoLike } from "../core/constraints.js"
import type { ZsDef } from "../core/bases/struct.js"
import { ZsTypeKind } from "../core/type-kind.js"
import type {
    $Get_GenericSignature,
    $Has_ClassShape,
    $Has_GenericSignature,
    $SchemaSubtypeOf
} from "../core/constraints.js"
import type { output, z } from "zod"

type $MakeArgs<Vars extends ZsTypeVar[]> = [
    ...{
        [I in keyof Vars]: $SchemaSubtypeOf<Vars[I]["def"]["extends"]>
    }
]

export type $MakeFunction<Generic extends $Has_GenericSignature> = <
    Args extends $MakeArgs<$Get_GenericSignature<Generic>["vars"]>
>(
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
> extends ZsMonoType<output<Generic["instanceSchema"]>, ZsInstantiationDef<Generic, Args>> {
    get actsLike() {
        return this.def.generic.instanceSchema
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
        (Generic["instanceSchema"] extends $Has_ClassShape<infer Shape>
            ? $Has_ClassShape<Shape>
            : {})

export function isInstantiation(obj: any): obj is ZsInstantiation {
    return obj instanceof _ZsInstantiation
}
