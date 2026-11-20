import type { ZsOverloads } from "../../../core/types.js"

export interface ZsCallAttrs<Overloads extends ZsOverloads = ZsOverloads> {
    overloads: Overloads
}
