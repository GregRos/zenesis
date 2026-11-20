import type { Access } from "../../../index.js"
import type { AnyZodTuple } from "../../../core/types.js"

export interface ZsConstructorAttrs<Args extends AnyZodTuple = AnyZodTuple> {
    args: Args
    access: Access
}
