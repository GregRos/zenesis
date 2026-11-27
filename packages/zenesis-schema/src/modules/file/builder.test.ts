import { OriginContextTracker, ZsFile, ZsFileBuilder, ZsModuleKind, ZsWorld } from "@lib"
import { expectBuilderUpdate } from "@testing"

const world = ZsWorld.create("root")
const builder = ZsFile.create(() => [], world)

it("is created owned by the given world", () => {
    expect(builder).toBeInstanceOf(ZsFileBuilder)
    expect(builder).toMatchObject({ _extras: { owner: world } })
})

it("describe returns a new builder with the description", () => {
    expectBuilderUpdate(builder, b => b.describe("types"), { extras: { description: "types" } })
})

it("Declare creates a file from its name, attributes, and extras", () => {
    const file = builder.describe("types").Declare("types.ts")
    expect(file).toBeInstanceOf(ZsFile)
    expect(file.def).toMatchObject({
        zsType: ZsModuleKind.File,
        name: "types.ts",
        description: "types",
        owner: world
    })
})

it("Declare prefers an explicit world", () => {
    const other = ZsWorld.create("other")
    expect(builder.Declare("types.ts", other).def.owner).toBe(other)
})

it("Declare falls back to the ambient world", () => {
    const file = OriginContextTracker.run(world, () =>
        ZsFile.create(() => []).Declare("ambient.ts")
    )
    expect(file.def.owner).toBe(world)
})
