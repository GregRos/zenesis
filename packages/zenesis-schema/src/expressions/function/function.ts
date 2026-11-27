import { __VALIDATES_LIKE__ } from "../../core/symbols.js"
import type { $ZodTuple, $ZodTupleItems } from "../../core/bases/constraints.js"
import type { $ZsTypeDef } from "../../core/bases/schema/zod-type.js"
import { z, ZodTuple, type ZodType } from "zod"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsMonoType } from "../../core/bases/schema/mono-type.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import type { $InferOuterFunctionType, $ZodFunctionArgs } from "zod/v4/core"

function createTuple<Items extends $ZsMonoLike[], Rest extends $ZsMonoLike | null>(
    items: Items,
    rest: Rest
): ZodTuple<Items, Rest> {
    return new ZodTuple({ type: "tuple", items, rest }) as ZodTuple<Items, Rest>
}

export interface ZsFunctionDef<ZParams extends ZodTuple<any, any>, ZReturns extends $ZsMonoLike>
    extends $ZsTypeDef {
    zsType: ZsTypeKind.ZsFunction
    args: ZParams
    returns: ZReturns
}

export class ZsFunction<
    ZArgs extends ZodTuple<any, any> = ZodTuple<any, any>,
    ZReturns extends $ZsMonoLike = $ZsMonoLike
> extends ZsMonoType<$InferOuterFunctionType<ZArgs, ZReturns>, ZsFunctionDef<ZArgs, ZReturns>> {
    protected [__VALIDATES_LIKE__]() {
        return z.function({
            input: this.def.args,
            output: this.def.returns
        })
    }

    args<Args extends $ZsMonoLike[] = $ZsMonoLike[]>(
        ...args: Args
    ): ZsFunction<ZodTuple<Args, this["def"]["args"]["def"]["rest"]>, ZReturns> {
        return new ZsFunction({
            ...this.def,
            args: createTuple(args, this.def.args.def.rest)
        })
    }

    rest<Rest extends $ZsMonoLike | null>(
        rest: Rest
    ): ZsFunction<ZodTuple<this["def"]["args"]["def"]["items"], Rest>, ZReturns> {
        return new ZsFunction({
            ...this.def,
            args: createTuple(this.def.args.def.items, rest)
        })
    }

    returns<Return2 extends ZodType>(returns: Return2): ZsFunction<ZArgs, Return2> {
        return new ZsFunction({
            ...this.def,
            returns
        })
    }

    static create<StrictArgs extends $ZsMonoLike[]>(
        ...args: StrictArgs
    ): ZsFunctionBuilder<StrictArgs, null> {
        return new ZsFunction({
            zsType: ZsTypeKind.ZsFunction,
            args: createTuple(args, null),
            returns: z.unknown()
        })
    }
}

export interface ZsFunctionBuilder<
    StrictArgs extends $ZsMonoLike[],
    Rest extends $ZsMonoLike | null = null
> {
    args<Args extends $ZsMonoLike[] = $ZsMonoLike[]>(...args: Args): ZsFunctionBuilder<Args, Rest>

    rest<Rest extends $ZsMonoLike | null>(rest: Rest): ZsFunctionBuilder<StrictArgs, Rest>

    returns<Return extends $ZsMonoLike>(
        returns: Return
    ): ZsFunction<ZodTuple<StrictArgs, Rest>, Return>
}
