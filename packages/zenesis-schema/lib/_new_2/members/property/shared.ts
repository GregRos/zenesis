import type { Access, ZsMonoLike } from "../../../index.js"
import type { Mutability, Optionality } from "../shared.js"

export interface ZsPropertyAttrs<
    Type extends ZsMonoLike = ZsMonoLike,
    Readonly extends Mutability = Mutability,
    Optional extends Optionality = Optionality
> {
    type: Type
    readonly: Readonly
    optional: Optional
    access: Access
}
