import { TsSourceBuilder } from "@zenesis/generate"
import { SyntaxKind } from "@typescript/native/ast"
import { ZsWorld } from "@zenesis/schema"
import { z } from "zod"

const builder = new TsSourceBuilder({ root: "out" })

it("emits forward references, local declarations, and grouped file and package imports", () => {
    const world = ZsWorld.create("models")
    const shared = world
        .file(function* () {
            yield this.typeAlias(() => z.string()).Declare("Text")
        })
        .Declare("shared.ts")
    const library = world.external("some-package")
    const file = world
        .file(function* () {
            const local = this.typeAlias(() => shared.Text).Declare("Local")
            yield this.typeAlias(() =>
                z.tuple([
                    local,
                    shared.Text,
                    library.import("A"),
                    library.import("A"),
                    library.import("B")
                ])
            ).Declare("Public")
        })
        .Declare("nested/main.ts")
    const blueprint = builder._buildBlueprint(file)
    expect([...blueprint.declarations.keys()]).toEqual(["Public", "Local"])
    expect(
        blueprint.declarations
            .get("Public")
            ?.modifiers?.some(m => m.kind === SyntaxKind.ExportKeyword)
    ).toBe(true)
    expect(
        blueprint.declarations
            .get("Local")
            ?.modifiers?.some(m => m.kind === SyntaxKind.ExportKeyword)
    ).toBe(false)
    expect(blueprint.imports).toEqual(
        new Map([
            ["../shared.js", new Set(["Text"])],
            ["some-package", new Set(["A", "B"])]
        ])
    )
    expect(builder._buildSourceFile(file).statements).toHaveLength(4)
})

it("rejects a collision with a later local or a second package", () => {
    const world = ZsWorld.create("models")
    const first = world.external("one").import("Item")
    const second = world.external("two").import("Item")
    const locals = world
        .file(function* () {
            yield this.typeAlias(() => first).Declare("Public")
            this.typeAlias(() => z.number()).Declare("Item")
        })
        .Declare("locals.ts")
    const packages = world
        .file(function* () {
            yield this.typeAlias(() => z.tuple([first, second])).Declare("Both")
        })
        .Declare("packages.ts")
    for (const file of [locals, packages]) {
        expect(() => builder._buildBlueprint(file)).toThrow(/Import "Item".*conflicts/)
    }
})

it("rejects a direct foreign declaration even after importing it through its proxy", () => {
    const world = ZsWorld.create("models")
    const shared = world
        .file(function* () {
            yield this.typeAlias(() => z.string()).Declare("Text")
        })
        .Declare("shared.ts")
    const file = world
        .file(function* () {
            const actual = world.files[0].body.pull("Text") as typeof shared.Text
            yield this.typeAlias(() => z.tuple([shared.Text, actual])).Declare("Both")
        })
        .Declare("main.ts")
    expect(() => builder._buildBlueprint(file)).toThrow(/outside this file's scope/)
})
