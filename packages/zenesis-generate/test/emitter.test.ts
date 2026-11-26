import { TsEmitter } from "@lib"
import { ZsWorld } from "@zenesis/schema"
import { mkdtempSync, readFileSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join } from "path"
import { z } from "zod"

it("combines building and printing for every file in a world", () => {
    const directory = mkdtempSync(join(tmpdir(), "zenesis-emitter-"))
    try {
        const world = ZsWorld.create("models")
        world
            .file(function* () {
                yield this.typeAlias(() => z.string()).Declare("Name")
            })
            .Declare("first.ts")
        world
            .file(function* () {
                yield this.typeAlias(() => z.number()).Declare("Value")
            })
            .Declare("nested/second.ts")

        new TsEmitter({ root: directory })._generateWorld(world)

        expect(readFileSync(join(directory, "first.ts"), "utf8").trim()).toBe(
            "export declare type Name = string;"
        )
        expect(readFileSync(join(directory, "nested", "second.ts"), "utf8").trim()).toBe(
            "export declare type Value = number;"
        )
    } finally {
        rmSync(directory, { recursive: true, force: true })
    }
})
