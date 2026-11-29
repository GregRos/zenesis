import { TsEmitter } from "@lib"
import { ZsFunction, ZsWorld } from "@zenesis/schema"
import { mkdtempSync, readFileSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join } from "path"
import { z } from "zod"

let directory: string

beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), "zenesis-property-names-"))
})

afterEach(() => {
    rmSync(directory, { recursive: true, force: true })
})

function emit(build: (world: ZsWorld) => void) {
    const world = ZsWorld.create("models")
    build(world)
    new TsEmitter({ root: directory })._generateWorld(world)
    return readFileSync(join(directory, "models.ts"), "utf8")
}

const names = [
    "plain",
    "$dollar_",
    "default",
    "foo-bar",
    "1x",
    "01",
    "1",
    "has space",
    "",
    'q"uote'
]
const expected = [
    "plain",
    "$dollar_",
    "default",
    '"foo-bar"',
    '"1x"',
    '"01"',
    "1",
    '"has space"',
    '""',
    '"q\\"uote"'
]

it("quotes non-identifier keys in object type literals", () => {
    const text = emit(world =>
        world
            .file(function* () {
                yield this.typeAlias(() =>
                    z.object(Object.fromEntries(names.map(name => [name, z.string()])))
                ).Declare("Obj")
            })
            .Declare("models.ts")
    )
    for (const name of expected) {
        expect(text).toContain(`${name}: string;`)
    }
})

it.each(["interface", "class"] as const)("quotes non-identifier %s members", kind => {
    const text = emit(world =>
        world
            .file(function* () {
                const producer = function* (this: any) {
                    for (const name of names) {
                        yield this.property(z.string()).Declare(name)
                    }
                    yield this.method([ZsFunction.create().returns(z.void())]).Declare("do-it")
                }
                yield kind === "class"
                    ? this.class(producer).Declare("Obj")
                    : this.interface(producer).Declare("Obj")
            })
            .Declare("models.ts")
    )
    for (const name of expected) {
        expect(text).toContain(`${name}: string;`)
    }
    expect(text).toContain('"do-it"(): void;')
})
