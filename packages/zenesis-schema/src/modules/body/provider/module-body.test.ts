import { jest } from "@jest/globals"
import { z } from "zod"
import { REGISTER, type ZsOwner } from "@lib/core/owners/owner"
import { ZsTypeAlias } from "@lib/declarations/type-alias/type-alias"
import { ZsValue } from "@lib/declarations/value/value"
import { ZsDeclarationProvider } from "@lib/modules/body/provider/declaration-provider"

function outerOwner(): ZsOwner {
    return { [REGISTER]: () => "outer" }
}

it("keeps declaration lookups separate even when invoked again for the same parent", () => {
    const definition = jest.fn(() => z.string())
    const provider = ZsDeclarationProvider.create(() => [
        ZsTypeAlias.create(definition).Declare("Thing")
    ])
    const parent = { id: "parent" }
    const first = provider.provide(parent)
    const second = provider.provide(parent)
    const firstAlias = first.pull("Thing")
    const secondAlias = second.pull("Thing")
    expect(firstAlias.id).toBe("parent:Thing")
    expect(secondAlias.id).toBe("parent:Thing")
    expect(firstAlias).not.toBe(secondAlias)
    expect(firstAlias.def.owner).not.toBe(secondAlias.def.owner)
    expect(first.pull("Thing")).toBe(firstAlias)
    expect(definition).not.toHaveBeenCalled()
    expect(firstAlias.resolveDefinition()).toBeInstanceOf(z.ZodString)
    expect(definition).toHaveBeenCalledTimes(1)
})

it("checks name availability against accrued declarations without advancing the producer", () => {
    const produce = jest.fn(function* () {
        ZsValue.create(z.string()).Declare("local")
        yield ZsValue.create(z.string()).Declare("first")
        yield ZsValue.create(z.string()).Declare("later")
    })
    const provider = ZsDeclarationProvider.create(produce)
    const parent = { id: "parent" }
    const body = provider.provide(parent)
    const other = provider.provide(parent)

    expect(body.isNameCurrentlyAvailable("local")).toBe(true)
    expect(body.isNameCurrentlyAvailable("first")).toBe(true)
    expect(produce).not.toHaveBeenCalled()

    const iterator = body[Symbol.iterator]()
    expect(iterator.next().value!.def.name).toBe("first")
    expect(body.isNameCurrentlyAvailable("local")).toBe(false)
    expect(body.isNameCurrentlyAvailable("first")).toBe(false)
    expect(body.isNameCurrentlyAvailable("later")).toBe(true)
    expect(other.isNameCurrentlyAvailable("first")).toBe(true)
    expect(produce).toHaveBeenCalledTimes(1)

    expect(iterator.next().value!.def.name).toBe("later")
    expect(body.isNameCurrentlyAvailable("later")).toBe(false)
    expect(iterator.next().value!.def.name).toBe("local")
    expect(iterator.next().done).toBe(true)
    expect([...body].map(node => node.id)).toEqual(["parent:first", "parent:later", "parent:local"])
    expect(body.isNameCurrentlyAvailable("unused")).toBe(true)
    expect(produce).toHaveBeenCalledTimes(1)
})

it("tracks yielded declaration clones by ID", () => {
    const provider = ZsDeclarationProvider.create(function* () {
        const node = ZsTypeAlias.create(() => z.string()).Declare("Name")
        yield node.describe("exported clone")
    })
    const declarations = [...provider.provide({ id: "parent" })]
    expect(declarations).toHaveLength(1)
    expect(declarations[0]).toMatchObject({
        id: "parent:Name",
        description: "exported clone",
        def: { exported: true }
    })

    const repeated = ZsDeclarationProvider.create(function* () {
        const node = ZsTypeAlias.create(() => z.string()).Declare("Name")
        yield node
        yield node.describe("same declaration")
    })
    expect(() => [...repeated.provide({ id: "parent" })]).toThrow(
        'Declaration "Name" was yielded more than once'
    )
})

it("rejects name collisions, double yields and foreign declarations", () => {
    const collision = ZsDeclarationProvider.create(function* () {
        yield ZsValue.create(z.string()).Declare("same")
        yield ZsValue.create(z.number()).Declare("same")
    })
    expect(() => [...collision.provide({ id: "parent" })]).toThrow(
        'A declaration named "same" already exists'
    )
    const repeated = ZsDeclarationProvider.create(function* () {
        const node = ZsValue.create(z.string()).Declare("same")
        yield node
        yield node
    })
    expect(() => [...repeated.provide({ id: "parent" })]).toThrow(
        'Declaration "same" was yielded more than once'
    )
    const foreignNode = ZsValue.create(z.string(), outerOwner()).Declare("foreign")
    const foreign = ZsDeclarationProvider.create(() => [foreignNode])
    expect(() => [...foreign.provide({ id: "parent" })]).toThrow("belongs to a different owner")
})
