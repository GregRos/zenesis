export type UnionToIntersection<U> = (U extends any ? (x: U) => void : never) extends (
    x: infer I
) => void
    ? I
    : never

export type OrderedIntersection<T extends unknown[]> = T extends [infer First, ...infer Rest]
    ? First & OrderedIntersection<Rest>
    : T extends (infer Element)[]
      ? UnionToIntersection<Element>
      : unknown
