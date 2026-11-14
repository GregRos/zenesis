import { ZsMemberKind } from "../core/member-kind.js"
import { ZsStructural } from "../core/misc-node.js"
import { ZsShape, ZsShapedRef } from "../core/types.js"
import type { ZsShapedInstantiation } from "../generics/instantiation.js"
import { ZsMemberDef } from "./common.js"

export type ZsImplementsKind = "auto implement" | "extend"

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
        kind: ZsImplementsKind = "auto implement"
    ) {
        return new ZsImplements<ShapeRef>({
            zsType: ZsMemberKind.Implements,
            implemented: shaped,
            kind
        })
    }
}
