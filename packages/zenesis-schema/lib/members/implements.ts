import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { ZsShape, ZsShapedRef } from "../core/types"
import { ZsMemberDef } from "./common"

export type ZsImplementsKind = "auto implement" | "extend"

export interface ZsImplementsDef<Shape extends ZsShape> extends ZsMemberDef {
    member: ZsMemberKind.ZsImplements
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
        return new ZsImplements({
            member: ZsMemberKind.ZsImplements,
            implemented: shaped,
            kind
        })
    }
}
