import { TypeDeclContext } from "@lib/declarations/type-decl-context"
import { NodeMap } from "@lib/utils/node-map"
import { tf } from "@lib/utils/tf"
import { ModuleScopedFactory } from "@zenesis/schema"
import { SyntaxKind } from "typescript/ast"

it("emits inherited classes without ownership metadata", () => {
    const parent = new ModuleScopedFactory().Class("Parent", function* () {})
    const child = parent.child("Child", parent.body)
    const refs = NodeMap.create(() => {
        throw new Error("Unexpected declaration reference")
    }).set(
        parent,
        tf.createTypeReferenceNode(tf.createIdentifier("Parent"), undefined)
    )
    const generated = new TypeDeclContext(refs).convert([], child)

    expect(generated.kind).toBe(SyntaxKind.ClassDeclaration)
    expect(generated.name.text).toBe("Child")
    expect(generated.heritageClauses).toHaveLength(1)
    expect(generated.heritageClauses[0].token).toBe(SyntaxKind.ExtendsKeyword)
    expect(generated.heritageClauses[0].types[0].expression.text).toBe("Parent")
    expect(generated.members).toHaveLength(0)
    expect(child.def.parent).toBe(parent)
    expect([...child.body.declarations]).toHaveLength(0)
})
