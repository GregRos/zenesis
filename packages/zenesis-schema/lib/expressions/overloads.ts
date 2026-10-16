import { ZsTypeDef } from "../core/types"
import { output } from "zod"
import { ZsMonoLike, ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"
import { ZsFunctionLike } from "../utils/unions"
import { ZsFunction } from "./function"

export interface ZsOverloadsDef<ZOverloads extends ZsFunctionLike>
    extends ZsTypeDef {
    type: ZsTypeKind.ZsOverloads
    overloads: ZOverloads[]
}
export type UnionToIntersection<U> = (
    U extends any ? (x: U) => void : never
) extends (x: infer I) => void
    ? I
    : never
export class ZsOverloads<
    ZOverloads extends ZsFunctionLike = ZsFunctionLike
> extends ZsMonoType<
    UnionToIntersection<output<ZOverloads>>,
    ZsOverloadsDef<ZOverloads>
> {
    readonly actsLike: ZsMonoLike<UnionToIntersection<output<ZOverloads>>>

    constructor(def: ZsOverloadsDef<ZOverloads>) {
        super(def)
        const arr = def.overloads
        if (arr.length === 0) {
            throw new Error("At least one overload is required.")
        }
        this.actsLike =
            arr.length === 1
                ? arr[0]
                : (arr.reduce((a, b) => a.and(b) as any) as any)
    }

    static create<ZOverloads extends ZsFunction>(
        overloads: () => Iterable<ZOverloads>
    ) {
        return new ZsOverloads<ZOverloads>({
            type: ZsTypeKind.ZsOverloads,
            overloads: [...overloads()]
        })
    }
}
