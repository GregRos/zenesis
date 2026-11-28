import { testOwner } from "./test-owner.js"
import "./ts-text.js"
import { jest } from "@jest/globals"
import { TypeExprContext } from "@lib/expressions/type-expr-context"
import { NodeMap } from "@lib/utils/node-map"
import { tf } from "@lib/utils/tf"
import { type TypeReferenceNode } from "@typescript/native/ast"
import { ZsFunction, ZsTypeAlias, type ZsReferableTypeLike } from "@zenesis/schema"
import { z } from "zod"

const missing = jest.fn<(schema: ZsReferableTypeLike) => TypeReferenceNode>()
let context: TypeExprContext

beforeEach(() => {
    missing.mockReset()
    missing.mockImplementation(node =>
        tf.createTypeReferenceNode(tf.createIdentifier((node as { name: string }).name))
    )
    context = new TypeExprContext(NodeMap.create(missing))
})

describe("NodeMap resolution stack", () => {
    const first = { id: "first" }
    const second = { id: "second" }

    it("records entered nodes outermost first", () => {
        const refs = NodeMap.create(missing).enter(first, "a").enter(second, "b")

        expect(refs.resolutionPath).toEqual(["a", "b"])
    })

    it("leaves the original map's stack untouched", () => {
        const refs = NodeMap.create(missing)
        refs.enter(first, "a")

        expect(refs.resolutionPath).toEqual([])
        expect(() => refs.enter(first, "a")).not.toThrow()
    })

    it("throws with the full path when a node is entered twice", () => {
        const refs = NodeMap.create(missing).enter(first, "a").enter(second, "b")

        expect(() => refs.enter(first, "a")).toThrow(
            "Circular schema reference with no declaration to break it: a -> b -> a"
        )
    })

    it("keeps the stack across set", () => {
        const alias = ZsTypeAlias.create(() => z.string()).Declare("Alias", testOwner)
        const refs = NodeMap.create(missing)
            .enter(first, "a")
            .set(alias, tf.createTypeReferenceNode(tf.createIdentifier("Alias")))

        expect(refs.resolutionPath).toEqual(["a"])
        expect(() => refs.enter(first, "a")).toThrow("a -> a")
    })
})

describe("cycles made only of zod nodes", () => {
    it("rejects a lazy that contains itself", () => {
        const node: z.ZodType = z.lazy(() => z.object({ next: node }))

        expect(() => context.recurse(node)).toThrow(
            "Circular schema reference with no declaration to break it: lazy -> object -> lazy"
        )
    })

    it("rejects an object whose shape getter returns itself", () => {
        const node = z.object({
            get next(): z.ZodOptional<typeof node> {
                return node.optional()
            }
        })

        // the property's optional wrapper is unwrapped by convertZodShape, not recursed into
        expect(() => context.recurse(node)).toThrow(
            "Circular schema reference with no declaration to break it: object -> object"
        )
    })

    it("rejects a cycle that passes through a function signature", () => {
        // expression -> member context (parameters/returns) -> expression
        const node: z.ZodType = z.lazy(() => ZsFunction.create().returns(node))

        expect(() => context.recurse(node)).toThrow("lazy -> zs_function -> lazy")
    })
})

describe("recursion that is not a cycle", () => {
    it("allows a lazy that resolves to a declaration of its own alias", () => {
        const tree: ZsTypeAlias = ZsTypeAlias.create(() =>
            z.object({ children: z.array(z.lazy(() => tree)) })
        ).Declare("Tree", testOwner)

        expect(context.recurse(tree.resolveDefinition())).toBeTs("{ children: Tree[] }")
    })

    it("allows the same schema in sibling positions", () => {
        const shared = z.object({ a: z.string() })

        expect(context.recurse(z.tuple([shared, shared]))).toBeTs("[{ a: string }, { a: string }]")
    })

    it("allows the same schema at different depths outside its own subtree", () => {
        const shared = z.string()

        expect(context.recurse(z.object({ a: shared, b: z.array(shared) }))).toBeTs(
            "{ a: string; b: string[] }"
        )
    })

    it("allows converting the same schema twice with one context", () => {
        const node = z.object({ a: z.string() })

        context.recurse(node)
        expect(() => context.recurse(node)).not.toThrow()
    })
})
