import { ZsAstExpr, ZS_AST_EXPR } from "@lib"
import { TypeExprContext } from "@lib/expressions/type-expr-context"
import { NodeMap } from "@lib/utils/node-map"
import { SyntaxKind } from "@typescript/native/ast"
import { createKeywordTypeNode } from "@typescript/native/ast/factory"
import { declare, type } from "declare-it"
import { z } from "zod"
import "./ts-text.js"

const node = createKeywordTypeNode(SyntaxKind.StringKeyword)
const validator = z.string().min(2)
const expression = ZsAstExpr.create(node, validator)

it("creates an AST expression with an explicit validator", () => {
    expect(expression).toBeInstanceOf(ZsAstExpr)
    expect(expression.ast).toBe(node)
    expect(expression.def).toMatchObject({
        zsType: ZS_AST_EXPR,
        astNode: node,
        validatesLike: validator
    })
})

it("has no static type of its own", () => {
    expect(() => expression.def.staticType()).toThrow("Should not be called.")
})

it("delegates validation to the supplied schema", () => {
    expect(expression.parse("hello")).toBe("hello")
    expect(expression.safeParse("x")).toMatchObject({ success: false })
    expect(expression.safeParse(1)).toMatchObject({ success: false })
})

it("emits its AST node as-is, including when nested", () => {
    const context = new TypeExprContext(
        NodeMap.create(() => {
            throw new Error("unexpected reference")
        })
    )
    expect(context.recurse(expression)).toBe(node)
    expect(context.recurse(z.array(expression))).toBeTs("string[]")
})

declare.it("infers explicit validation and native wrappers", expect => {
    expect(type<z.infer<typeof expression>>).to_equal(type<string>)
    expect(type<z.infer<ReturnType<typeof expression.nullable>>>).to_equal(type<string | null>)
    expect(type<z.infer<ReturnType<typeof expression.optional>>>).to_equal(type<string | undefined>)
})
