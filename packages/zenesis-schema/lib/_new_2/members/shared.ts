import type { output } from "zod/v4/mini"
import type { __INTERNAL__ } from "../core/bases/struct.js"
import type { TypeOfZodLike, ZsMonoLike } from "../core/constraints.js"
import type { OrderedIntersection } from "../utils/type-tools.js"
import type { ZsFunctionLike } from "../../utils/unions.js"

export { __INTERNAL__ } from "../core/bases/struct.js"

export type EnumLike = Record<string, string | number>

export type ZsOverloads = ZsFunctionLike[]

export type $OverloadSignature<Overloads extends ZsOverloads> =
    OrderedIntersection<{
        [K in keyof Overloads]: TypeOfZodLike<Overloads[K]>
    }>

export interface ZsMemberShaped<Shape extends object = object> {
    [__INTERNAL__]: { memberShape: Shape }
}
export type $MemberShape<T extends ZsMemberShaped> =
    T[typeof __INTERNAL__]["memberShape"]

export type Mutability = "readonly" | "mutable"
export type Optionality = "optional" | "required"

export type _PropertyShape<
    Name extends string,
    Type extends ZsMonoLike,
    Readonly extends Mutability,
    Optional extends Optionality
> = Readonly extends "readonly"
    ? Optional extends "optional"
        ? { readonly [K in Name]?: output<Type> }
        : { readonly [K in Name]: output<Type> }
    : Optional extends "optional"
      ? { [K in Name]?: output<Type> }
      : { [K in Name]: output<Type> }

export function fromReadonlyBoolean<NewReadonly extends boolean>(
    readonly?: NewReadonly
): NewReadonly extends true ? "readonly" : "mutable" {
    return (readonly ? "readonly" : "mutable") as any
}
export function fromOptionalBoolean<NewOptional extends boolean>(
    optional?: NewOptional
): NewOptional extends true ? "optional" : "required" {
    return (optional !== false ? "optional" : "required") as any
}
