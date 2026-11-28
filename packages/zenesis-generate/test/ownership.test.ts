import { testOwner, testWorld } from "./test-owner.js"
import { jest } from "@jest/globals"
import { TypeDeclContext } from "@lib/declarations/type-decl-context"
import { TsModuleContext } from "@lib/modules/module"
import { NodeMap } from "@lib/utils/node-map"
import { tf } from "@lib/utils/tf"
import { DeclarationFactory, ZsFile, ZsClass, ZsTypeAlias, ZsTypeVar } from "@zenesis/schema"
import { SyntaxKind } from "@typescript/native/ast"
import { z } from "zod"

it("reuses cached references for cloned declarations and scoped arguments", () => {
    const declaration = ZsTypeAlias.create(() => z.string()).Declare("Name", testOwner)
    const variable = ZsTypeVar.create("T").arg
    const missing = jest.fn(() => tf.createTypeReferenceNode(tf.createIdentifier("Name")))
    const scopedReference = tf.createTypeReferenceNode(tf.createIdentifier("T"))
    const refs = NodeMap.create(missing).set(variable, scopedReference)
    const reference = refs.get(declaration)

    expect(refs.get(declaration.meta({ title: "Name" }))).toBe(reference)
    expect(refs.get(declaration.describe("Name"))).toBe(reference)
    expect(refs.get(variable.describe("T"))).toBe(scopedReference)
    expect(missing).toHaveBeenCalledTimes(1)
})

it("keeps same-named type arguments distinct across cached and nested scopes", () => {
    const first = ZsTypeVar.create("T").arg
    const second = ZsTypeVar.create("T").arg
    const firstReference = tf.createTypeReferenceNode(tf.createIdentifier("First"))
    const secondReference = tf.createTypeReferenceNode(tf.createIdentifier("Second"))
    const replacement = tf.createTypeReferenceNode(tf.createIdentifier("Replacement"))
    const missing = jest.fn(() => secondReference)
    const refs = new NodeMap([[first, firstReference]], missing)

    expect(refs.get(first.describe("first"))).toBe(firstReference)
    expect(refs.get(first)).toBe(firstReference)
    expect(refs.get(second)).toBe(secondReference)
    expect(refs.get(second.describe("second"))).toBe(secondReference)
    expect(missing).toHaveBeenCalledTimes(1)

    const scoped = refs.set(first.describe("override"), replacement)
    expect(scoped.get(first)).toBe(replacement)
    expect(scoped.get(second)).toBe(secondReference)
    expect(refs.get(first)).toBe(firstReference)
})

it("emits scoped local declarations without exporting them", () => {
    const file = testWorld()
        .file(function* () {
            const local = this.class(function* () {}).Declare("Local")
            const alias = this.typeAlias(() => z.string()).Declare("LocalAlias")
            this.forall("T")
                .where("T", variable => variable.extends(z.string()))
                .typeAlias(({ vars }) => vars.T)
                .Declare("LocalGeneric")
            yield this.interface(function* () {
                yield this.property(local).Declare("local")
                yield this.property(alias).Declare("name")
            }).Declare("Public")
        })
        .Declare("models.ts")
    const context = new TsModuleContext(() => {
        throw new Error("Unexpected import")
    })
    const generated = context.generateModule(file.body).declarations

    expect([...generated.keys()]).toEqual(["Public", "Local", "LocalAlias", "LocalGeneric"])
    expect(generated.get("Public")).toMatchObject({
        kind: SyntaxKind.InterfaceDeclaration
    })
    expect(generated.get("Public")?.modifiers?.map(modifier => modifier.kind)).toEqual([
        SyntaxKind.ExportKeyword,
        SyntaxKind.DeclareKeyword
    ])
    expect(generated.get("Local")).toMatchObject({
        kind: SyntaxKind.ClassDeclaration
    })
    for (const name of ["Local", "LocalAlias", "LocalGeneric"]) {
        expect(generated.get(name)?.modifiers?.map(modifier => modifier.kind)).toEqual([
            SyntaxKind.DeclareKeyword
        ])
    }
    for (const name of ["LocalAlias", "LocalGeneric"]) {
        expect(generated.get(name)).toMatchObject({
            kind: SyntaxKind.TypeAliasDeclaration
        })
    }
    expect(context.generateModule(file.body).declarations).toEqual(generated)
})

it("emits inherited classes without ownership metadata", () => {
    const parent = new DeclarationFactory(testOwner).class(function* () {}).Declare("Parent")
    const child = ZsClass.create(function* () {})
        .extends(parent)
        .Declare("Child", parent.def.owner)
    const refs = NodeMap.create(() => {
        throw new Error("Unexpected declaration reference")
    }).set(parent, tf.createTypeReferenceNode(tf.createIdentifier("Parent"), undefined))
    const generated = new TypeDeclContext(refs).convert([], child)

    expect(generated.kind).toBe(SyntaxKind.ClassDeclaration)
    expect(generated.name.text).toBe("Child")
    expect(generated.heritageClauses).toHaveLength(1)
    expect(generated.heritageClauses[0].token).toBe(SyntaxKind.ExtendsKeyword)
    expect(generated.heritageClauses[0].types[0].expression.text).toBe("Parent")
    expect(generated.members).toHaveLength(0)
    expect(child.def.parent).toBe(parent)
    expect([...child.body]).toHaveLength(0)
})
