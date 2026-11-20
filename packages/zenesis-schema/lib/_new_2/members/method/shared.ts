import type { Access, ZsOverloads } from "../../../index.js"
import type { Optionality } from "../shared.js"

export interface ZsMethodAttrs<
    Overloads extends ZsOverloads = ZsOverloads,
    Optional extends Optionality = Optionality
> {
    optional: Optional
    access: Access
    overloads: Overloads
}
