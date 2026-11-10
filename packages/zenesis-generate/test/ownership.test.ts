import { TypeDeclContext } from "@lib/declarations/type-decl-context"
import { ImportContext } from "@lib/modules/module"
import { NodeMap } from "@lib/utils/node-map"
import { tf } from "@lib/utils/tf"
import { ModuleScopedFactory, ZsFile } from "@zenesis/schema"
import { SyntaxKind } from "typescript/ast"
import { z } from "zod"

it("emits scoped local declarations without exporting them", () => {
    const file = ZsFile.create("models", function* () {
        const local = this.Class("Local", function* () {})
        const alias = this.TypeAlias("LocalAlias", z.string())
        this.forall("T")
            .where("T", variable => variable.extends(z.string()))
            .TypeAlias("LocalGeneric", args => args.T)
        yield this.Interface("Public", function* () {
            yield this.Property("local", local)
            yield this.Property("name", alias)
        })
    })
    const context = new ImportContext(() => {
        throw new Error("Unexpected import")
    })
    const generated = context.generateModule(file.body).declarations

    expect([...generated.keys()]).toEqual([
        "Public",
        "Local",
        "LocalAlias",
        "LocalGeneric"
    ])
    expect(generated.get("Public")).toMatchObject({
        kind: SyntaxKind.InterfaceDeclaration
    })
    expect(
        generated.get("Public")?.modifiers?.map(modifier => modifier.kind)
    ).toEqual([SyntaxKind.ExportKeyword, SyntaxKind.DeclareKeyword])
    expect(generated.get("Local")).toMatchObject({
        kind: SyntaxKind.ClassDeclaration
    })
    for (const name of ["Local", "LocalAlias", "LocalGeneric"]) {
        expect(
            generated.get(name)?.modifiers?.map(modifier => modifier.kind)
        ).toEqual([SyntaxKind.DeclareKeyword])
    }
    for (const name of ["LocalAlias", "LocalGeneric"]) {
        expect(generated.get(name)).toMatchObject({
            kind: SyntaxKind.TypeAliasDeclaration
        })
    }
    expect(context.generateModule(file.body).declarations).toEqual(generated)
})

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
