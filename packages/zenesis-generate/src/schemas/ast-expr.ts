import type { TypeNode } from "@typescript/native/ast"
import { z } from "zod"
import { __VALIDATES_LIKE__, ZsMonoType, type $ZsMonoLike, type $ZsTypeDef } from "@zenesis/schema"

export const ZS_AST_EXPR = "zs_ast_expr"

export interface ZsAstExprDef<As> extends $ZsTypeDef {
    zsType: typeof ZS_AST_EXPR
    validatesLike: $ZsMonoLike<As>
    astNode: TypeNode
    staticType: () => As
}

/** A type expression given directly as a TypeScript AST node, emitted as-is. */
export class ZsAstExpr<As = any> extends ZsMonoType<As, ZsAstExprDef<As>> {
    protected [__VALIDATES_LIKE__]() {
        return this.def.validatesLike
    }
    get ast(): TypeNode {
        return this.def.astNode
    }

    static create<As = any>(typeNode: TypeNode, validatesLike: z.ZodType<As, As> = z.any()) {
        return new ZsAstExpr<As>({
            zsType: ZS_AST_EXPR,
            astNode: typeNode,
            validatesLike,
            staticType() {
                throw new Error("Should not be called.")
            }
        })
    }
}
