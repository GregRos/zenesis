import { jest } from "@jest/globals"
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { OriginContextTracker, REGISTER } from "../lib/core/index.js"
import { ZsDeclKind } from "../lib/declarations/index.js"
import { _ZsInstantiation } from "../lib/expressions/index.js"
import { ZsExternalModule, ZsFile, ZsModuleKind } from "../lib/modules/index.js"
import { createImportReference } from "../lib/modules/declaration-provider/create-import-reference.js"
import { ZsWorld } from "../lib/world.js"
import type { $FileName } from "../lib/modules/file/builder.js"
import { zs_type_of } from "./d-helpers.js"

it("registers modules only when their builders are declared", () => {
    const world = ZsWorld.create("root")
    const producer = jest.fn(() => [])
    const fileBuilder = world.file(producer).describe("file")
    const moduleBuilder = world.externalModule().describe("module")
    expect(world.files).toEqual([])
    expect(world.imports).toEqual([])
    const file = fileBuilder.Declare("types.ts")
    const external = moduleBuilder.Declare("library")
    const imported = external.import<{ value: string }>("Imported")
    expect(world.files).toEqual([file])
    expect(world.imports).toEqual([external])
    expect(file.def).toMatchObject({
        id: "root:types.ts",
        owner: world,
        description: "file"
    })
    expect(external.def).toMatchObject({
        id: "root:library",
        owner: world,
        description: "module"
    })
    expect(imported.def).toMatchObject({
        id: "Imported",
        name: "Imported"
    })
    expect(producer).not.toHaveBeenCalled()
})

it("provides a lazy cached file body with owned declarations and export references", () => {
    const world = ZsWorld.create("root")
    let calls = 0
    const file = world
        .file(function* () {
            calls++
            this.typeAlias(() => z.number()).Declare("Local")
            yield this.typeAlias(() => z.string()).Declare("Text")
        })
        .Declare("types.ts")
    expect(calls).toBe(0)
    const text = file.body.pull("Text")
    expect(text.def.id).toBe("root:types.ts:Text")
    expect(text.def.owner).not.toBe(world)
    expect(text.def.exported).toBe(true)
    const declarations = [...file.body]
    expect(declarations.map(node => node.def.name)).toEqual(["Text", "Local"])
    expect(declarations[1].def.exported).not.toBe(true)
    expect([...file.body]).toEqual(declarations)
    expect(file.body).toBe(file.body)
    expect(file.proxy.Text.parse("hello")).toBe("hello")
    const origin = { def: { zsType: ZsModuleKind.File } }
    const reference = createImportReference({
        name: "Text",
        text: "Text",
        origin,
        deref: () => text
    })
    expect(reference.origin).toBe(origin)
    expect(reference.parse("hello")).toBe("hello")
    expect(calls).toBe(1)
    expect(OriginContextTracker.current).toBeUndefined()
})

it("uses explicit, factory, and ambient owners while rejecting missing or invalid owners", () => {
    const world = ZsWorld.create("first")
    const other = ZsWorld.create("second")
    const file = world.file(() => []).Declare("override.ts", other)
    expect(file.def.owner).toBe(other)
    expect(world.files).toEqual([])
    const external = OriginContextTracker.run(world, () =>
        ZsExternalModule.create().Declare("library")
    )
    const imported = external.import("Imported")
    expect(imported.def).not.toHaveProperty("owner")
    expect(
        OriginContextTracker.run(world, () => ZsFile.create(() => []).Declare("ambient.ts")).def
            .owner
    ).toBe(world)
    expect(() => ZsFile.create(() => []).Declare("missing" as $FileName)).toThrow(
        "No owner context available"
    )
    expect(() => ZsExternalModule.create().Declare("missing")).toThrow("No owner context available")
})

it("rejects duplicate registrations without changing the owner's collections", () => {
    const world = ZsWorld.create("root")
    const external = world.externalModule().Declare("library")
    expect(() => world.externalModule().Declare("library")).toThrow("already exists in this world")
    expect(() => world.file(() => []).Declare("library" as $FileName)).toThrow(
        "already exists in this world"
    )
    const other = ZsWorld.create("other")
    expect(() => other[REGISTER](external)).toThrow("different world")
    expect(world.files).toEqual([])
    expect(world.imports).toEqual([external])
})

it("makes external instantiations with permissive validation and retained arguments", () => {
    const world = ZsWorld.create("root")
    const external = world.externalModule().Declare("library")
    const imported = external.import<{ value: string }>("Imported")
    const first = z.literal("hello")
    const second = z.number()
    const instance = imported.make(first, second)
    expect(instance).toBeInstanceOf(_ZsInstantiation)
    expect(instance.def.generic).toBe(imported)
    expect(instance.def.args).toEqual([first, second])
    expect(instance.actsLike).toBe(imported.instanceSchema)
    expect(imported.parse(42)).toBe(42)
    expect(instance.parse(42)).toBe(42)
    expect(z.object({ value: instance }).parse({ value: undefined })).toEqual({
        value: undefined
    })
    expect(() => Reflect.apply(imported.make, imported, [])).toThrow(
        "require at least one type argument"
    )
})

declare.it("infers named modules, external types, and instantiation metadata", expect => {
    const world = ZsWorld.create("root")
    const external = world.externalModule().Declare("library")
    const imported = external.import<{ value: string }>("Imported")
    const instance = imported.make(z.literal("hello"), z.number())
    expect(type_of(external.def.owner)).to_equal(type<ZsWorld>)
    expect(type_of(imported.name)).to_equal(type<string>)
    expect(type_of(instance.def.generic)).to_equal(type<typeof imported>)
    expect(type_of(instance.def.args)).to_equal(type<z.ZodType[]>)
    expect(zs_type_of(imported)).to_equal(type<{ value: string }>)
    expect(zs_type_of(instance)).to_equal(type<{ value: string }>)
    const file = world
        .file(function* () {
            yield this.typeAlias(() => z.string()).Declare("Text")
        })
        .Declare("types.ts")
    expect(type_of(file.name)).to_equal(type<"types.ts">)
    expect(zs_type_of(file.proxy.Text)).to_equal(type<string>)
    const declaration = file.body.pull("Text")
    const reference = createImportReference({
        name: "Text",
        text: "Text",
        origin: file,
        deref: () => declaration
    })
    expect(type_of(reference.deref())).to_equal(type<typeof declaration>)
    createImportReference({
        name: "Text",
        text: "Text",
        origin: { def: { zsType: ZsModuleKind.External } },
        deref: () => declaration
    })
    // @ts-expect-error Reference origins must have a module kind.
    createImportReference({ name: "Text", text: "Text", origin: { def: { zsType: ZsDeclKind.Class } }, deref: () => declaration })
    // @ts-expect-error A name alone does not identify a module.
    file.body.ref({ name: "types.ts" }, "Text")
    // @ts-expect-error References must target declarations.
    createImportReference({ name: "Text", text: "Text", origin: file, deref: () => z.string() })
    // @ts-expect-error External instantiations require an argument.
    imported.make()
    // @ts-expect-error File names must end in .ts.
    world.file(() => []).Declare("not-a-file")
    // @ts-expect-error Files cannot belong to external modules.
    ZsFile.create(() => []).Declare("wrong", external)
})
