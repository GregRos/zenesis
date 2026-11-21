import type { TypeOfZodLike } from "../_new_2/core/constraints.js"
import type { OrderedIntersection } from "../_new_2/utils/type-tools.js"

export type { UnionToIntersection, OrderedIntersection } from "../_new_2/utils/type-tools.js"

export type Replace<Target, Overwrite> = Omit<Target, keyof Overwrite> & {
    [K in keyof Overwrite]: Overwrite[K]
}

export type DeepReplace<Target, Overwrite> = {
    [K in keyof Target]: K extends keyof Overwrite
        ? Target[K] extends object
            ? DeepReplace<Target[K], Overwrite[K]>
            : Overwrite[K]
        : Target[K]
}
export type ZOrderedIntersection<T extends any[]> = OrderedIntersection<{
    [K in keyof T]: TypeOfZodLike<T[K]>
}>

export type Simplify<T> = {
    [K in keyof T]: T[K]
} & {}
