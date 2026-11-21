import { declarationIds } from "../core/id-provider.js"
import { ZsMemberKind } from "../_new_2/members/kinds.js"
import { ZsStructural } from "../core/misc-node.js"
import type { ZsMonoLike } from "../core/mono-type.js"
import { ZsShape, ZsShapedRef } from "../core/types.js"
import type { ZsShapedInstantiation } from "../generics/instantiation.js"
import { ZsMemberDef } from "./common.js"

export type ZsImplementsKind = "implements" | "extends"

export interface ZsImplementsDef<ShapedRef extends ZsShapedRef>
    extends ZsMemberDef {
    zsType: ZsMemberKind.Implements
    kind: ZsImplementsKind
    implemented: ShapedRef | ZsShapedInstantiation<ShapedRef>
}

/**
 * An implements declaration in a class or an extends declaration in an interface.
 */
export class ZsImplements<
    Shape extends ZsShapedRef = ZsShapedRef
> extends ZsStructural<ZsImplementsDef<Shape>> {
    get shape(): Shape["shape"] {
        return this.def.implemented.shape as Shape["shape"]
    }
    static create<ShapeRef extends ZsShapedRef>(
        shaped: ShapeRef | ZsShapedInstantiation<ShapeRef>,
        kind: ZsImplementsKind
    ) {
        return new ZsImplements<ShapeRef>({
            zsType: ZsMemberKind.Implements,
            implemented: shaped,
            kind
        })
    }
}
