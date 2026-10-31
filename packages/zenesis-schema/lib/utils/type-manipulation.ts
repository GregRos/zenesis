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

export type OrderedIntersection<T extends any[]> = T extends [
    infer First,
    ...infer Rest
]
    ? First & OrderedIntersection<Rest>
    : unknown
