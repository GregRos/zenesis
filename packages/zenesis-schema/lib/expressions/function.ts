import { AnyZodTuple, ZodTupleItems, ZsTypeDef } from "../core/types"
import { z, ZodTuple, type ZodType } from "zod"
import type { ZsMonoLike } from "../core/mono-type"
import { ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"

function createTuple<
    Items extends ZsMonoLike[],
    Rest extends ZsMonoLike | null
>(items: Items, rest: Rest): ZodTuple<Items, Rest> {
    return new ZodTuple({ type: "tuple", items, rest }) as ZodTuple<Items, Rest>
}

export interface ZsFunctionDef<
    ZParams extends AnyZodTuple,
    ZReturns extends ZsMonoLike
> extends ZsTypeDef {
    type: ZsTypeKind.ZsFunction
    args: ZParams
    returns: ZReturns
}

export class ZsFunction<
    ZTuple extends AnyZodTuple = AnyZodTuple,
    ZReturns extends ZsMonoLike = ZsMonoLike
> extends ZsMonoType<
    z.output<z.ZodFunction<ZTuple, ZReturns>>,
    ZsFunctionDef<ZTuple, ZReturns>
> {
    readonly actsLike = z.function({
        input: this.def.args,
        output: this.def.returns
    }) as ZsMonoLike<z.output<z.ZodFunction<ZTuple, ZReturns>>>

    private get _rest() {
        return this.def.args.def.rest
    }

    args<Args extends [ZodType, ...ZodType[]] | []>(
        ...params: Args
    ): ZsFunction<
        ZodTuple<Args, this["def"]["args"]["def"]["rest"]>,
        ZReturns
    > {
        return new ZsFunction({
            ...this.def,
            args: createTuple<Args, ZTuple["def"]["rest"]>(params, this._rest)
        })
    }

    rest<Rest extends ZodType>(
        rest: Rest
    ): ZsFunction<
        ZodTuple<this["def"]["args"]["def"]["items"], Rest>,
        ZReturns
    > {
        return new ZsFunction({
            ...this.def,
            args: this.def.args.rest(rest)
        })
    }

    returns<Return2 extends ZodType>(
        returns: Return2
    ): ZsFunction<ZTuple, Return2> {
        return new ZsFunction({
            ...this.def,
            returns
        })
    }

    static create<Args extends ZodTupleItems | []>(
        ...args: Args
    ): ZsRestBuilder<ZodTuple<Args, null>> {
        return new ZsFunction({
            type: ZsTypeKind.ZsFunction,
            args: createTuple(args, null),
            returns: z.unknown()
        })
    }
}

export interface ZsRestBuilder<Tuple extends AnyZodTuple> {
    args<Args extends [ZodType, ...ZodType[]] | []>(
        ...params: Args
    ): ZsRestBuilder<ZodTuple<Args, Tuple["def"]["rest"]>>

    rest<Rest extends ZodType>(
        rest: Rest
    ): ZsRestBuilder<ZodTuple<Tuple["def"]["items"], Rest>>

    returns<Return extends ZodType>(returns: Return): ZsFunction<Tuple, Return>
}
