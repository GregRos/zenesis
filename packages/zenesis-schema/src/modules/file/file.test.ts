import { declare, type } from "declare-it"
import { z } from "zod"
import { OriginContextTracker, ZsFile, ZsWorld, type $FileName } from "@lib"
import { zs_type_of } from "../../_testing/dit-helpers.js"

describe("file bodies", () => {
    function setup() {
        const world = ZsWorld.create("root")
        const counter = { calls: 0 }
        const file = world
            .file(function* () {
                counter.calls++
                this.typeAlias(() => z.number()).Declare("Local")
                yield this.typeAlias(() => z.string()).Declare("Text")
                yield this.forall("T")
                    .typeAlias((_, { T }) => T)
                    .Declare("Identity")
            })
            .Declare("types.ts")
        return { world, counter, file }
    }

    it("runs the file producer once, on first use of an export", () => {
        const { world, counter, file } = setup()
        expect(counter.calls).toBe(0)
        expect(file.Text.parse("hello")).toBe("hello")
        expect(counter.calls).toBe(1)
        expect(file.Identity.make(z.string()).parse("hello")).toBe("hello")
        expect([...world.files[0].body]).toHaveLength(3)
        expect(counter.calls).toBe(1)
    })

    it("gives exports file-based IDs, a file owner and the exported flag", () => {
        const { world, file } = setup()
        const text = file.Text
        expect(text.id).toBe("root:types.ts:Text")
        expect(text.def.owner).not.toBe(world)
        expect(text.def.exported).toBe(true)
    })

    it("lists exported declarations before local ones and caches the body", () => {
        const { world } = setup()
        const declarations = [...world.files[0].body]
        expect(declarations.map(node => node.def.name)).toEqual(["Text", "Identity", "Local"])
        expect(declarations[2].def.exported).not.toBe(true)
        expect([...world.files[0].body]).toEqual(declarations)
    })

    it("exposes working export schemas, including generic ones", () => {
        const { file } = setup()
        expect(file.Text.parse("hello")).toBe("hello")
        const identity = file.Identity
        const instance = identity.make(z.string())
        expect(instance.def.generic).toBe(identity)
        expect(instance.parse("hello")).toBe("hello")
    })

    it("leaves no ambient owner behind after running the producer", () => {
        const { world } = setup()
        expect([...world.files[0].body]).toHaveLength(3)
        expect(OriginContextTracker.current).toBeUndefined()
    })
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

declare.it("infers file export types", expect => {
    const file = ZsWorld.create("root")
        .file(function* () {
            yield this.typeAlias(() => z.string()).Declare("Text")
        })
        .Declare("types.ts")
    expect(zs_type_of(file.Text)).to_equal(type<string>)
})

declare.it("requires file names to end in .ts", () => {
    const world = ZsWorld.create("root")
    // @ts-expect-error File names must end in .ts.
    world.file(() => []).Declare("not-a-file")
})
