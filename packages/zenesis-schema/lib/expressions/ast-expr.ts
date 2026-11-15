import { z } from "zod"
import { $ZsTypeDef } from "../core/types.js"
import { ZsMonoLike, ZsMonoType } from "../core/mono-type.js"
import { ZsTypeKind } from "../core/type-kind.js"
export type TypeNodeMock = { _typeNodeBrand: any }
export interface ZsAstExprDef<As> extends $ZsTypeDef {
    zsType: ZsTypeKind.ZsAstExpr
    actsLike: ZsMonoLike<As>
    astNode: TypeNodeMock
    staticType: () => As
}

export class ZsAstExpr<As = any> extends ZsMonoType<As, ZsAstExprDef<As>> {
    readonly actsLike = this.def.actsLike
    readonly ast = this.def.astNode

    static create<As = any>(
        typeNode: TypeNodeMock,
        actsLike: z.ZodType<As, As> = z.any()
    ) {
        return new ZsAstExpr<As>({
            zsType: ZsTypeKind.ZsAstExpr,
            astNode: typeNode,
            actsLike,
            staticType() {
                throw new Error("Should not be called.")
            }
        })
    }
}
