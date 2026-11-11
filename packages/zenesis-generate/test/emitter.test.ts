import { TsEmitter } from "@lib"
import { ZsFile, ZsTypeAlias, ZsWorld } from "@zenesis/schema"
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join } from "path"
import { z } from "zod"

let directory: string

beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), "zenesis-emitter-"))
})

afterEach(() => {
    rmSync(directory, { recursive: true, force: true })
})

it("writes a file under root while retaining local declarations", () => {
    const file = ZsFile.create("models", function* () {
        const local = this.TypeAlias("Local", z.string())
        yield this.Interface("Public", function* () {
            yield this.Property("name", local)
        })
    })
    const root = join(directory, "generated")
    const emitter = new TsEmitter({ root })

    emitter._emitFile(file)

    const source = readFileSync(join(root, "models.ts"), "utf8")
    expect(readdirSync(root)).toEqual(["models.ts"])
    expect(source).toContain("export declare interface Public")
    expect(source).toContain("name: Local;")
    expect(source).toContain("declare type Local = string;")
    expect(source).not.toContain("export declare type Local")
})

it("writes every world file and resolves local and external module imports", () => {
    const world = ZsWorld.create("models")
    const shared = world.File("shared/models", function* () {
        yield this.TypeAlias("Identifier", z.string())
    })
    const entity = world.Import("external-library").import("Entity")
    world.File("features/consumer", function* () {
        yield this.Interface("Consumer", function* () {
            yield this.Property("id", shared.Identifier)
            yield this.Property("otherId", shared.Identifier)
            yield this.Property("entity", entity)
            yield this.Property("other", entity.meta({ title: "Entity" }))
        })
    })
    world.File("shared/consumer", function* () {
        yield this.Interface("LocalConsumer", function* () {
            yield this.Property("id", shared.Identifier)
        })
    })
    const emitter = new TsEmitter({ root: directory })

    emitter._emitWorld(world)

    const sharedSource = readFileSync(
        join(directory, "shared", "models.ts"),
        "utf8"
    )
    const consumerPath = join(directory, "features", "consumer.ts")
    const consumerSource = readFileSync(consumerPath, "utf8")
    expect(sharedSource).toContain("export declare type Identifier = string;")
    expect(consumerSource).toContain(
        'import { Identifier } from "../shared/models.js";'
    )
    expect(consumerSource).toContain(
        'import { Entity } from "external-library";'
    )
    expect(consumerSource).toContain("id: Identifier;")
    expect(consumerSource).toContain("entity: Entity;")
    expect(consumerSource).toContain("other: Entity;")
    expect(
        readFileSync(join(directory, "shared", "consumer.ts"), "utf8")
    ).toContain('import { Identifier } from "./models.js";')

    emitter._emitWorld(world)
    expect(readFileSync(consumerPath, "utf8")).toBe(consumerSource)
})

it("emits discovered declaration dependencies once without exporting them", () => {
    const dependency = ZsTypeAlias.create("Dependency", () => z.string())
    const file = ZsFile.create("models", function* () {
        yield this.TypeAlias("Public", dependency)
    })

    new TsEmitter({ root: directory })._emitFile(file)

    const source = readFileSync(join(directory, "models.ts"), "utf8")
    expect(source).toContain("export declare type Public = Dependency;")
    expect(source).toContain("declare type Dependency = string;")
    expect(source).not.toContain("export declare type Dependency")
    expect(source.match(/type Dependency/g)).toHaveLength(1)
})

it("emits cloned declarations and metadata references using their original identity", () => {
    const file = ZsFile.create("models", function* () {
        const local = this.TypeAlias("Local", z.string())
        const publicType = this.Interface("Public", function* () {
            yield this.Property("name", local.describe("Name"))
            yield this.Property("other", local.meta({ title: "Other" }))
            yield this.Property("original", local)
        })
        yield publicType.meta({ title: "Public" })
        yield this.forall("T").TypeAlias("Generic", args =>
            args.T.describe("Argument")
        )
    })

    new TsEmitter({ root: directory })._emitFile(file)

    const source = readFileSync(join(directory, "models.ts"), "utf8")
    expect(source).toContain("export declare interface Public")
    expect(source).toContain("name: Local;")
    expect(source).toContain("other: Local;")
    expect(source).toContain("original: Local;")
    expect(source.match(/interface Public/g)).toHaveLength(1)
    expect(source.match(/type Local/g)).toHaveLength(1)
    expect(source).not.toContain("export declare type Local")
    expect(source).toContain("export declare type Generic<T> = T;")
})
