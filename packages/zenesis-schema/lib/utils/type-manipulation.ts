import type { z } from "zod"
import type { TypeOfZodLike } from "../index.js"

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
export type UnionToIntersection<U> = (
    U extends any ? (x: U) => void : never
) extends (x: infer I) => void
    ? I
    : never

export type OrderedIntersection<T extends unknown[]> = T extends [
    infer First,
    ...infer Rest
]
    ? First & OrderedIntersection<Rest>
    : T extends (infer Element)[]
      ? UnionToIntersection<Element>
      : unknown

export type ZOrderedIntersection<T extends any[]> = OrderedIntersection<{
    [K in keyof T]: TypeOfZodLike<T[K]>
}>

export type Simplify<T> = {
    [K in keyof T]: T[K]
} & {}
