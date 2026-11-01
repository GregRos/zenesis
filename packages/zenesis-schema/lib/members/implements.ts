import { ZsMemberKind } from "../core/member-kind"
import { ZsStructural } from "../core/misc-node"
import { ZsShape, ZsShapedRef } from "../core/types"
import type { DeclarationOwners } from "../declarations/common"
import { ZsMemberDef } from "./common"

export type ZsImplementsKind = "auto implement" | "extend"

export interface ZsImplementsDef<
    Shape extends ZsShape,
    Owner extends DeclarationOwners
> extends ZsMemberDef {
    memberType: ZsMemberKind.Implements
    kind: ZsImplementsKind
    implemented: ZsShapedRef<Shape>
    owner: Owner
}

/**
 * An implements declaration in a class or an extends declaration in an interface.
 */
export class ZsImplements<
    Shape extends ZsShape = ZsShape,
    Owner extends DeclarationOwners = DeclarationOwners
> extends ZsStructural<ZsImplementsDef<Shape, Owner>> {
    get shape(): Shape {
        return this.def.implemented.shape as any
    }

    static create<Shape extends ZsShape, Owner extends DeclarationOwners>(
        owner: Owner,
        shaped: ZsShapedRef<Shape>,
        kind: ZsImplementsKind = "auto implement"
    ) {
        return new ZsImplements<Shape, Owner>({
            memberType: ZsMemberKind.Implements,
            implemented: shaped,
            kind,
            owner: owner
        })
    }
}
