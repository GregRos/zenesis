import { jest } from "@jest/globals"
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { OriginContextTracker, REGISTER } from "@lib/core/index"
import { ZsDeclKind } from "@lib/declarations/index"
import { _ZsInstantiation } from "@lib/expressions/index"
import { ZsMemberKind } from "@lib/members/index"
import { ZsFile, ZsModuleKind } from "@lib/modules/index"
import { createImportReference } from "@lib/modules/body/create-import-reference"
import { ZsWorld } from "@lib/world"
import type { $FileName } from "@lib/modules/file/builder"
import { zs_type_of } from "../_testing/dit-helpers.js"

it("registers files and returns their export proxy directly", () => {
    const world = ZsWorld.create("root")
    const producer = jest.fn(() => [])
    const file = world.file(producer).Declare("types.ts")
    const external = world.external("library")
    const imported = external.import<{ value: string }>("Imported")
    expect(world.files).toHaveLength(1)
    expect(world.files[0].def).toMatchObject({
        id: "root:types.ts",
        owner: world
    })
    expect(external.def).toMatchObject({
        zsType: ZsModuleKind.External,
        name: "library"
    })
    expect(external.def).not.toHaveProperty("id")
    expect(external.def).not.toHaveProperty("owner")
    expect(imported.def).toMatchObject({
        id: `{ Imported } from "library"`,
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
            yield this.forall("T")
                .typeAlias((_, { T }) => T)
                .Declare("Identity")
        })
        .Declare("types.ts")
    expect(calls).toBe(0)
    const text = file.Text
    expect(text.id).toBe("root:types.ts:Text")
    expect(text.def.owner).not.toBe(world)
    expect(text.def.exported).toBe(true)
    const declarations = [...world.files[0].body]
    expect(declarations.map(node => node.def.name)).toEqual(["Text", "Identity", "Local"])
    expect(declarations[2].def.exported).not.toBe(true)
    expect([...world.files[0].body]).toEqual(declarations)
    expect(file.Text.parse("hello")).toBe("hello")
    const identity = file.Identity
    const instance = identity.make(z.string())
    expect(instance.def.generic).toBe(identity)
    expect(instance.parse("hello")).toBe("hello")
    const actual = world.files[0].body.pull("Text") as typeof text
    const origin = { def: { zsType: ZsModuleKind.File } }
    const reference = createImportReference({
        name: "Text",
        text: "Text",
        origin,
        deref: () => actual
    })
    expect(reference.origin).toBe(origin)
    expect(reference.parse("hello")).toBe("hello")
    expect(calls).toBe(1)
    expect(OriginContextTracker.current).toBeUndefined()
})

it("nests world, file, declaration, and member IDs", () => {
    const world = ZsWorld.create("root")
    const file = world
        .file(function* () {
            yield this.interface(function* () {
                yield this.property(z.string()).Declare("name")
                yield this.indexer(z.string(), z.string()).Declare()
            }).Declare("Contract")
        })
        .Declare("types.ts")
    expect(world.id).toBe("root")
    expect(world.files[0].id).toBe("root:types.ts")
    expect(file.Contract.id).toBe("root:types.ts:Contract")
    expect([...file.Contract.members].map(member => member.id)).toEqual([
        "root:types.ts:Contract.name",
        `${ZsMemberKind.Indexer}_1`
    ])
})

it("gives same-named imports from same-named external modules the same ID", () => {
    const world = ZsWorld.create("root")
    const first = world.external("library").import("Entity")
    const second = world.external("library").import("Entity")
    expect(first.id).toBe(`{ Entity } from "library"`)
    expect(second).not.toBe(first)
    expect(second.id).toBe(first.id)
    expect(world.external("other").import("Entity").id).not.toBe(first.id)
})

it("uses explicit, factory, and ambient owners for files", () => {
    const world = ZsWorld.create("first")
    const other = ZsWorld.create("second")
    const file = world.file(() => []).Declare("override.ts", other)
    expect(file.def.owner).toBe(other)
    expect(world.files).toEqual([])
    expect(
        OriginContextTracker.run(world, () => ZsFile.create(() => []).Declare("ambient.ts")).def
            .owner
    ).toBe(world)
    expect(() => ZsFile.create(() => []).Declare("missing" as $FileName)).toThrow(
        "No owner context available"
    )
})

it("rejects duplicate file registrations without treating externals as owned", () => {
    const world = ZsWorld.create("root")
    const external = world.external("library")
    const sameName = world.external("library")
    expect(sameName).not.toBe(external)
    world.file(() => []).Declare("library.ts")
    expect(() => world.file(() => []).Declare("library.ts")).toThrow("already exists in this world")
    const other = ZsWorld.create("other")
    expect(() => other[REGISTER](world.files[0])).toThrow("different world")
    expect(world.files).toHaveLength(1)
})

it("makes external instantiations with permissive validation and retained arguments", () => {
    const world = ZsWorld.create("root")
    const external = world.external("library")
    const imported = external.import<{ value: string }>("Imported")
    const first = z.literal("hello")
    const second = z.number()
    const instance = imported.make(first, second)
    expect(instance).toBeInstanceOf(_ZsInstantiation)
    expect(instance.def.generic).toBe(imported)
    expect(instance.def.args).toEqual([first, second])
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
    const external = world.external("library")
    const imported = external.import<{ value: string }>("Imported")
    const instance = imported.make(z.literal("hello"), z.number())
    expect(type_of(external.name)).to_equal(type<"library">)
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
    expect(zs_type_of(file.Text)).to_equal(type<string>)
    const declaration = world.files[0].body.pull("Text") as typeof file.Text
    const reference = createImportReference({
        name: "Text",
        text: "Text",
        origin: world.files[0],
        deref: () => declaration
    })
    expect(type_of(reference.deref())).to_equal(type<typeof declaration>)
    createImportReference({
        name: "Text",
        text: "Text",
        origin: { def: { zsType: ZsModuleKind.External } },
        deref: () => declaration
    })
    createImportReference({
        name: "Text",
        text: "Text",
        // @ts-expect-error Reference origins must have a module kind.
        origin: { def: { zsType: ZsDeclKind.Class } },
        deref: () => declaration
    })
    // @ts-expect-error A name alone does not identify a module.
    file.body.ref({ name: "types.ts" }, "Text")
    createImportReference({
        name: "Text",
        text: "Text",
        origin: world.files[0],
        // @ts-expect-error References must target declarations.

        deref: () => z.string()
    })
    // @ts-expect-error External instantiations require an argument.
    imported.make()
    // @ts-expect-error File names must end in .ts.
    world.file(() => []).Declare("not-a-file")
})
