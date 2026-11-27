import type { output } from "zod"
import type { $ZodOfType, $ZsFunctionLike, $ZsMonoLike } from "../core/bases/constraints.js"
import type { OrderedIntersection } from "../utils/type-tools.js"

export type Access = "public" | "protected" | "private" | ""

export type EnumLike = Record<string, string | number>

export type ZsOverloads = $ZsFunctionLike[]

export type $OverloadSignature<Overloads extends ZsOverloads> = OrderedIntersection<{
    [K in keyof Overloads]: $ZodOfType<Overloads[K]>
}>

export type Mutability = "readonly" | "mutable"
export type Optionality = "optional" | "required"

export type _PropertyShape<
    Name extends string,
    Type extends $ZsMonoLike,
    Readonly extends Mutability,
    Optional extends Optionality
> = Readonly extends "readonly"
    ? {
          readonly [K in keyof PropertyOutput<Name, Type, Optional>]: PropertyOutput<
              Name,
              Type,
              Optional
          >[K]
      }
    : PropertyOutput<Name, Type, Optional>

// Mirror the field schema constructed by ZsMemberBody, including Zod's output optionality.
type PropertyOutput<Name extends string, Type extends $ZsMonoLike, Optional extends Optionality> =
    PropertyIsOptional<Type, Optional> extends true
        ? { [K in Name]?: output<Type> }
        : { [K in Name]: output<Type> }

type PropertyIsOptional<
    Type extends $ZsMonoLike,
    Optional extends Optionality
> = Optional extends "optional"
    ? true
    : Type extends { _zod: { optout: "optional" } }
      ? true
      : false

export function fromReadonlyBoolean<NewReadonly extends boolean>(
    readonly?: NewReadonly
): NewReadonly extends true ? "readonly" : "mutable" {
    return (readonly !== false ? "readonly" : "mutable") as any
}
export function fromOptionalBoolean<NewOptional extends boolean>(
    optional?: NewOptional
): NewOptional extends true ? "optional" : "required" {
    return (optional !== false ? "optional" : "required") as any
}
