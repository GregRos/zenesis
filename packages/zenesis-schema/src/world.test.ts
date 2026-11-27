import { jest } from "@jest/globals"
import { z } from "zod"
import { REGISTER, ZsMemberKind, ZsWorld } from "@lib"

describe("file registration", () => {
    it("registers files with world-based IDs and the world as owner", () => {
        const world = ZsWorld.create("root")
        world.file(() => []).Declare("types.ts")
        expect(world.files).toHaveLength(1)
        expect(world.files[0].id).toBe("root:types.ts")
        expect(world.files[0].def.owner).toBe(world)
    })

    it("does not run the file producer on registration", () => {
        const producer = jest.fn(() => [])
        ZsWorld.create("root").file(producer).Declare("types.ts")
        expect(producer).not.toHaveBeenCalled()
    })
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
