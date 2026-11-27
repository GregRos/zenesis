import { ZsAstExpr, ZsTypeKind } from "@lib"
import { SyntaxKind } from "@typescript/native/ast"
import { createKeywordTypeNode } from "@typescript/native/ast/factory"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "@testing"

const node = createKeywordTypeNode(SyntaxKind.StringKeyword)
const validator = z.string().min(2)
const expression = ZsAstExpr.create(node, validator)

it("creates an AST expression with an explicit validator", () => {
    expect(expression).toBeInstanceOf(ZsAstExpr)
    expect(expression).toMatchObject({
        ast: node,
        def: {
            zsType: ZsTypeKind.ZsAstExpr,
            astNode: node,
            validatesLike: validator
        }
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

declare.it("infers explicit validation and native wrappers", expect => {
    expect(zs_type_of(expression)).to_equal(type<string>)
    expect(zs_type_of(expression.nullable())).to_equal(type<string | null>)
    expect(zs_type_of(expression.optional())).to_equal(type<string | undefined>)
})
