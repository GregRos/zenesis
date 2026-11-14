import { ZsFile } from "@lib/containers/file"
import { ZsExternalModule } from "@lib/containers/foreign-module"
import { foreignShape, ZsExternalImport } from "@lib/containers/foreign-import"
import { symActual, ZsModuleBody } from "@lib/containers/module-body"
import { ModuleScopedFactory } from "@lib/containers/module-builder"
import { ZsTypeAlias } from "@lib/declarations/alias"
import { z } from "zod"
import { declare } from "declare-it"
import {
    ImportContext,
    ZsMappedKeyRef,
    ZsTypeVar,
    ZsWorld,
    isExportableTypeLike,
    type ZsMonoLike
} from "@lib"
import { ZsInstantiation } from "@lib/generics/instantiation"
import { isInstantiation, isImport } from "@lib/utils/check/is-reference"

it("retains world files and external modules without evaluating file scopes", () => {
    const world = ZsWorld.create("models")
    const external = world.Import("external")
    let executions = 0
    const exports = world.File("entities", function* () {
        executions++
        yield this.TypeAlias("Name", z.string())
    })

    expect(executions).toBe(0)
    expect(world.imports).toEqual([external])
    expect(world.files).toHaveLength(1)
    expect(world.files[0]).toBeInstanceOf(ZsFile)
    expect(world.files[0].name).toBe("entities")
    expect([...world.files[0].body].map(node => node.name)).toEqual(["Name"])
    expect(exports.Name.parse("entity")).toBe("entity")
    expect(executions).toBe(1)
})

it("tracks declarations and imports independently of emitted source", () => {
    const context = new ImportContext(node => node.origin.name)
    const local = ZsTypeAlias.create("Local", () => z.string())
    const external = ZsExternalModule.create("external")
    const entity = external.import("Entity")
    const identifier = external.import("Identifier")
    const file = ZsFile.create("models", function* () {
        yield this.TypeAlias("Name", z.string())
    })
    const imported = file.proxy.Name

    context.addDeclaration(local, true)
    expect(context.registerReferable(local)).toBe("Local")
    expect(context.registerReferable(local.meta({ title: "Local" }))).toBe(
        "Local"
    )
    expect(context.registerReferable(entity)).toBe("Entity")
    expect(context.registerReferable(entity.describe("Entity"))).toBe("Entity")
    expect(context.registerReferable(entity)).toBe("Entity")
    context.registerReferable(identifier)
    context.registerReferable(imported)
    context.registerReferable(file.proxy.Name)

    expect([...context.declarations.values()]).toEqual([
        { schema: local, exported: true }
    ])
    expect(context.imports).toEqual(
        new Map([
            ["external", new Set(["Entity", "Identifier"])],
            ["models", new Set(["Name"])]
        ])
    )
})

it("rejects duplicate declarations, name collisions, and escaped scope nodes", () => {
    const context = new ImportContext(node => node.origin.name)
    const local = ZsTypeAlias.create("Entity", () => z.string())
    context.addDeclaration(local)

    expect(() => context.addDeclaration(local)).toThrow(
        "Module body has already declared this node"
    )
    expect(() => context.addDeclaration(local.describe("Entity"))).toThrow(
        "Module body has already declared this node"
    )
    expect(() =>
        context.registerReferable(
            ZsExternalModule.create("external").import("Entity")
        )
    ).toThrow("Module body already has a declaration with the name: Entity")
    expect(() =>
        context.addDeclaration(ZsTypeAlias.create("Entity", () => z.number()))
    ).toThrow("Module body already has a declaration with the name: Entity")
    expect(() => context.registerReferable(ZsTypeVar.create("T").arg)).toThrow(
        "has escaped its scope"
    )
    expect(() =>
        context.registerReferable(ZsMappedKeyRef.create("K", z.literal("key")))
    ).toThrow("has escaped its scope")
})

it("creates files from module scopes", () => {
    const file = ZsFile.create("models", function* () {
        yield this.TypeAlias("Name", z.string())
    })

    expect(file).toBeInstanceOf(ZsFile)
    expect(file.name).toBe("models")
    expect(file.def.name).toBe("models")
    expect(file.body).toBeInstanceOf(ZsModuleBody)
    expect([...file.body]).toHaveLength(1)
    expect(Reflect.get(file.proxy, symActual)).toBe(file)
})

it("caches and iterates module body exports", () => {
    const alias = ZsTypeAlias.create("Name", () => z.string())
    const body = ZsModuleBody.create(() => [alias])

    expect([...body]).toEqual([alias])
    expect([...body]).toEqual([alias])
})

it("exports cloned declarations once without retaining their originals as locals", () => {
    const file = ZsFile.create("models", function* () {
        const original = this.TypeAlias("Name", z.string())
        yield original.meta({ title: "Name" })
        yield original.describe("Name")
        yield original
    })

    const declarations = [...file.body]
    expect(declarations).toHaveLength(1)
    expect(declarations[0].def.exported).toBe(true)
    expect(file.body.pull("Name")).toBe(declarations[0])
    expect([...file.body]).toEqual(declarations)
})
let zMonoLike: ZsMonoLike<{}> = z.string()

it("retains local declarations and exports only yielded declarations lazily", () => {
    let executions = 0
    const file = ZsFile.create("models", function () {
        executions++
        const local = this.Class("Local", function* () {})
        const exported = this.TypeAlias("Public", z.string())
        expect(local.def.exported).toBe(false)
        expect(exported.def.exported).toBe(false)
        return [exported]
    })

    expect(executions).toBe(0)
    const declarations = [...file.body]
    expect(declarations.map(declaration => declaration.name)).toEqual([
        "Public",
        "Local"
    ])
    expect(declarations.map(declaration => declaration.def.exported)).toEqual([
        true,
        false
    ])
    expect([...file.body]).toEqual(declarations)
    expect(executions).toBe(1)
})

it("registers ordinary and generic factories with the same owning body", () => {
    const body = new ZsModuleBody([])
    const factory = new ModuleScopedFactory(body)
    const generic = factory
        .forall("T")
        .where("T", variable => variable.extends(z.string()))
    const declarations = [
        factory.Class("LocalClass", function* () {}),
        factory.Interface("LocalInterface", function* () {}),
        factory.TypeAlias("LocalAlias", z.string()),
        factory.Const("constant", z.number()),
        factory.Let("mutable", z.boolean()),
        factory.Var("variable", z.string()),
        factory.Function("callable", z.function({ output: z.void() })),
        generic.Class("GenericClass", function* (args) {
            yield this.Property("value", args.T)
        }),
        generic.Interface("GenericInterface", function* (args) {
            yield this.Property("value", args.T)
        }),
        generic.TypeAlias("GenericAlias", args => args.T)
    ]

    expect([...body]).toEqual(declarations)
    for (const declaration of declarations) {
        expect(declaration.def.exported).toBe(false)
    }

    const later = factory.TypeAlias("Later", z.number())
    expect([...body]).toEqual([...declarations, later])
})

it("registers yielded external declarations without exposing local exports", () => {
    const exported = ZsTypeAlias.create("Public", () => z.string())
    const file = ZsFile.create("models", function* () {
        this.TypeAlias("Local", z.number())
        yield exported
        expect(exported.def.exported).toBe(true)
    })

    expect(file.body.pull("Public")).toBe(exported)
    expect(file.proxy.Public.parse("value")).toBe("value")
    expect([...file.body].map(declaration => declaration.name)).toEqual([
        "Public",
        "Local"
    ])
    expect(() => Reflect.apply(file.body.pull, file.body, ["Local"])).toThrow(
        "No export named Local"
    )
})

it("distinguishes exportable types from scoped type expressions", () => {
    const variable = ZsTypeVar.create("T")
    const key = ZsMappedKeyRef.create("K", z.literal("name"))
    const imported = ZsExternalModule.create("external").import("Entity")

    expect(isExportableTypeLike(variable.arg)).toBe(false)
    expect(isExportableTypeLike(key)).toBe(false)
    expect(isExportableTypeLike(imported)).toBe(true)
})

it("creates foreign modules and imports", () => {
    const foreign = ZsExternalModule.create("external")
    const imported = foreign.import<{ id: number }>("Entity")
    const typeArgument = z.string()
    const instance = imported.make(typeArgument)

    expect(foreign.name).toBe("external")
    expect(foreign.isZenesis).toBe(false)
    expect(imported).toBeInstanceOf(ZsExternalImport)
    expect(imported.origin).toBe(foreign)
    expect(imported.name).toBe("Entity")
    expect(imported.shape[foreignShape]).toBe(true)
    expect(instance).toBeInstanceOf(ZsInstantiation)
    expect(isInstantiation(instance)).toBe(true)
    expect(isInstantiation(imported)).toBe(false)
    expect(instance.def.generic).toBe(imported)
    expect(instance.shape[foreignShape]).toBe(true)
    expect(instance.def.typeArgs).toEqual([typeArgument])
    expect(() => Reflect.apply(imported.make, imported, [])).toThrow(
        "Empty type arguments provided."
    )
})

it("retains imported generic references as instantiation targets", () => {
    const file = ZsFile.create("shared", function* () {
        yield this.forall("T").TypeAlias("Box", args => z.array(args.T))
    })
    const imported = file.proxy.Box
    const argument = z.string()
    const instance = imported.make(argument)
    const detachedMake = imported.make

    expect(instance.def.generic).toBe(imported)
    expect(isImport(instance.def.generic)).toBe(true)
    expect(instance.def.typeArgs[0]).toBe(argument)
    expect(detachedMake(argument).def.generic).toBe(imported)
    expect(isInstantiation(instance)).toBe(true)
})
it("constructs module factories", () => {
    const factory = new ModuleScopedFactory()
    const type = factory.TypeAlias("Text", z.string())
    const constant = factory.Const("VERSION", z.literal("1"))
    const variable = factory.Var("state", z.number())
    const mutable = factory.Let("ready", z.boolean())
    const callable = factory.Function("run", z.function({ output: z.void() }))

    expect(type).toBeInstanceOf(ZsTypeAlias)
    expect(type.parse("ok")).toBe("ok")
    expect([constant.def.style, variable.def.style, mutable.def.style]).toEqual(
        ["const", "var", "let"]
    )
    expect(callable.def.style).toBe("function")
})
