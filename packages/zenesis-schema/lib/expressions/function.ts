import {
    AnyZodTuple,
    ZodKindedAny as ZodTypeAny,
    ZodTupleItems,
    ZsTypeDef
} from "../core/types"
import { z, ZodTuple } from "zod"
import { ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"

function createTuple<
    Items extends ZodTypeAny[],
    Rest extends ZodTypeAny | null
>(items: Items, rest: Rest): ZodTuple<Items, Rest> {
    return new ZodTuple({ type: "tuple", items, rest }) as ZodTuple<Items, Rest>
}

export interface ZsFunctionDef<
    ZParams extends AnyZodTuple,
    ZReturns extends ZodTypeAny
> extends ZsTypeDef {
    type: ZsTypeKind.ZsFunction
    args: ZParams
    returns: ZReturns
}

export class ZsFunction<
    ZTuple extends AnyZodTuple = ZodTuple<any, any>,
    ZReturns extends ZodTypeAny = ZodTypeAny
> extends ZsMonoType<
    z.output<z.ZodFunction<ZTuple, ZReturns>>,
    ZsFunctionDef<ZTuple, ZReturns>
> {
    readonly actsLike = z.function({
        input: this._def.args,
        output: this._def.returns
    })

    private get _rest() {
        return this._def.args._def.rest
    }

    args<Args extends [ZodTypeAny, ...ZodTypeAny[]] | []>(
        ...params: Args
    ): ZsFunction<
        ZodTuple<Args, this["_def"]["args"]["_def"]["rest"]>,
        ZReturns
    > {
        return new ZsFunction({
            ...this._def,
            args: createTuple<Args, ZTuple["_def"]["rest"]>(params, this._rest)
        })
    }

    rest<Rest extends ZodTypeAny>(
        rest: Rest
    ): ZsFunction<
        ZodTuple<this["_def"]["args"]["_def"]["items"], Rest>,
        ZReturns
    > {
        return new ZsFunction({
            ...this._def,
            args: this._def.args.rest(rest)
        })
    }

    returns<Return2 extends ZodTypeAny>(
        returns: Return2
    ): ZsFunction<ZTuple, Return2> {
        return new ZsFunction({
            ...this._def,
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
    args<Args extends [ZodTypeAny, ...ZodTypeAny[]] | []>(
        ...params: Args
    ): ZsRestBuilder<ZodTuple<Args, Tuple["_def"]["rest"]>>

    rest<Rest extends ZodTypeAny>(
        rest: Rest
    ): ZsRestBuilder<ZodTuple<Tuple["_def"]["items"], Rest>>

    returns<Return extends ZodTypeAny>(
        returns: Return
    ): ZsFunction<Tuple, Return>
}
