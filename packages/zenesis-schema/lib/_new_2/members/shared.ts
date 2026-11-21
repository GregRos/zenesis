import type { output } from "zod/v4/mini"
import type { ZsMonoLike } from "../../core/mono-type.js"
import type { __INTERNAL__ } from "../core/bases/struct.js"

export { __INTERNAL__ } from "../core/bases/struct.js"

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
