import { __VALIDATES_LIKE__ } from "../../core/symbols.js"
import { z } from "zod"
import type { $ZsTypeDef } from "../../core/bases/schema/zod-type.js"
import { ZsMonoType } from "../../core/bases/schema/mono-type.js"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsTypeKind } from "../../core/type-kind.js"
export type TypeNodeMock = { _typeNodeBrand: any }
export interface ZsAstExprDef<As> extends $ZsTypeDef {
    zsType: ZsTypeKind.ZsAstExpr
    validatesLike: $ZsMonoLike<As>
    astNode: TypeNodeMock
    staticType: () => As
}

export class ZsAstExpr<As = any> extends ZsMonoType<As, ZsAstExprDef<As>> {
    protected [__VALIDATES_LIKE__]() {
        return this.def.validatesLike
    }
    readonly ast = this.def.astNode

    static create<As = any>(typeNode: TypeNodeMock, validatesLike: z.ZodType<As, As> = z.any()) {
        return new ZsAstExpr<As>({
            zsType: ZsTypeKind.ZsAstExpr,
            astNode: typeNode,
            validatesLike,
            staticType() {
                throw new Error("Should not be called.")
            }
        })
    }
}
