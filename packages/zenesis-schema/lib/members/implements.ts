import { ZsMemberKind } from "../core/member-kind.js"
import { ZsStructural } from "../core/misc-node.js"
import { ZsShape, ZsShapedRef } from "../core/types.js"
import { ZsMemberDef } from "./common.js"

export type ZsImplementsKind = "auto implement" | "extend"

export interface ZsImplementsDef<Shape extends ZsShape> extends ZsMemberDef {
    type: ZsMemberKind.Implements
    kind: ZsImplementsKind
    implemented: ZsShapedRef<Shape>
}

/**
 * An implements declaration in a class or an extends declaration in an interface.
 */
export class ZsImplements<Shape extends ZsShape = ZsShape> extends ZsStructural<
    ZsImplementsDef<Shape>
> {
    get shape(): Shape {
        return this.def.implemented.shape as any
    }

    static create<Shape extends ZsShape>(
        shaped: ZsShapedRef<Shape>,
        kind: ZsImplementsKind = "auto implement"
    ) {
        return new ZsImplements<Shape>({
            type: ZsMemberKind.Implements,
            implemented: shaped,
            kind
        })
    }
}
