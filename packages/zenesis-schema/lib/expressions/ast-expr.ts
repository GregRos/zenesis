import { TypeNode } from "typescript/ast"
import { z } from "zod"
import { ZsTypeDef } from "../core/types"
import { ZsMonoLike, ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"
export interface ZsAstExprDef<As> extends ZsTypeDef {
    type: ZsTypeKind.ZsAstExpr
    actsLike: ZsMonoLike<As>
    astNode: TypeNode
    staticType: () => As
}

export class ZsAstExpr<As = any> extends ZsMonoType<As, ZsAstExprDef<As>> {
    readonly actsLike = this._def.actsLike
    readonly ast = this._def.astNode

    static create<As>(typeNode: TypeNode, actsLike: ZsMonoLike<As> = z.any()) {
        return new ZsAstExpr<As>({
            type: ZsTypeKind.ZsAstExpr,
            astNode: typeNode,
            actsLike,
            staticType() {
                throw new Error("Should not be called.")
            }
        })
    }
}
