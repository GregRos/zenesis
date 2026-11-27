import { jest } from "@jest/globals"
import { z } from "zod"
import { declare } from "declare-it"
import {
    type ZsOwner,
    ZsTypeAlias,
    ZsValue,
    ZsDeclarationProvider,
    ZsWorld,
    symActual,
    createImportReference,
    ZsModuleKind
} from "@lib"
import { owner } from "@testing"
it("provides separate declaration lookups for each body of the same parent", () => {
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
    expect(first.pull("Thing")).toBe(firstAlias)
    expect(definition).not.toHaveBeenCalled()
    expect(firstAlias.resolveDefinition()).toBeInstanceOf(z.ZodString)
    expect(definition).toHaveBeenCalledTimes(1)
})

describe("name availability", () => {
    function setup() {
        const produce = jest.fn(function* () {
            ZsValue.create(z.string()).Declare("local")
            yield ZsValue.create(z.string()).Declare("first")
            yield ZsValue.create(z.string()).Declare("later")
        })
        const provider = ZsDeclarationProvider.create(produce)
        const parent = { id: "parent" }
        return { produce, body: provider.provide(parent), other: provider.provide(parent) }
    }

    it("reports every name as available without running the producer", () => {
        const { produce, body } = setup()
        expect(body.isNameCurrentlyAvailable("local")).toBe(true)
        expect(body.isNameCurrentlyAvailable("first")).toBe(true)
        expect(produce).not.toHaveBeenCalled()
    })

    it("marks names of declarations created so far as taken, including local ones", () => {
        const { body } = setup()
        const iterator = body[Symbol.iterator]()
        expect(iterator.next().value!.def.name).toBe("first")
        expect(body.isNameCurrentlyAvailable("local")).toBe(false)
        expect(body.isNameCurrentlyAvailable("first")).toBe(false)
        expect(body.isNameCurrentlyAvailable("later")).toBe(true)
        expect(iterator.next().value!.def.name).toBe("later")
        expect(body.isNameCurrentlyAvailable("later")).toBe(false)
        expect(body.isNameCurrentlyAvailable("unused")).toBe(true)
    })

    it("does not share taken names with another body for the same parent", () => {
        const { body, other } = setup()
        body[Symbol.iterator]().next()
        expect(other.isNameCurrentlyAvailable("first")).toBe(true)
    })

    it("does not advance or rerun the producer when checking names", () => {
        const { produce, body } = setup()
        const iterator = body[Symbol.iterator]()
        iterator.next()
        body.isNameCurrentlyAvailable("later")
        expect(iterator.next().value!.def.name).toBe("later")
        expect(iterator.next().value!.def.name).toBe("local")
        expect(iterator.next().done).toBe(true)
        expect([...body].map(node => node.id)).toEqual([
            "parent:first",
            "parent:later",
            "parent:local"
        ])
        expect(produce).toHaveBeenCalledTimes(1)
    })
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

it("rejects declarations with colliding names", () => {
    const collision = ZsDeclarationProvider.create(function* () {
        yield ZsValue.create(z.string()).Declare("same")
        yield ZsValue.create(z.number()).Declare("same")
    })
    expect(() => [...collision.provide({ id: "parent" })]).toThrow(
        'A declaration named "same" already exists'
    )
})

it("rejects declarations that belong to a different owner", () => {
    const foreignNode = ZsValue.create(z.string(), owner()).Declare("foreign")
    const foreign = ZsDeclarationProvider.create(() => [foreignNode])
    expect(() => [...foreign.provide({ id: "parent" })]).toThrow("belongs to a different owner")
})

declare.it("rejects a name alone as a module reference", () => {
    const file = ZsWorld.create("root")
        .file(function* () {
            yield this.typeAlias(() => z.string()).Declare("Text")
        })
        .Declare("types.ts")
    // @ts-expect-error A name alone does not identify a module.
    file.body.ref({ name: "types.ts" }, "Text")
})

describe("pull", () => {
    function setup() {
        const provider = ZsDeclarationProvider.create(function* () {
            ZsTypeAlias.create(() => z.string()).Declare("Local")
            yield ZsTypeAlias.create(() => z.string()).Declare("Text")
            yield ZsValue.create(z.string()).Declare("value")
        })
        return provider.provide({ id: "parent" })
    }

    it("returns the exported declaration with the given name", () => {
        expect(setup().pull("Text").name).toBe("Text")
    })

    it("rejects names with no declaration", () => {
        expect(() => setup().pull("Missing" as any)).toThrow("No export named Missing")
    })

    it("rejects declarations that are not exported", () => {
        expect(() => setup().pull("Local" as any)).toThrow('Declaration "Local" is not exported')
    })

    it("does not export values", () => {
        expect(() => setup().pull("value" as any)).toThrow("No export named value")
    })
})

it("resolve runs the producer to completion", () => {
    const produced = jest.fn()
    const body = ZsDeclarationProvider.create(function* () {
        yield ZsValue.create(z.string()).Declare("first")
        produced()
    }).provide({ id: "parent" })
    body.resolve()
    expect(produced).toHaveBeenCalledTimes(1)
})

it("rejects import references yielded as declarations", () => {
    const reference = createImportReference({
        name: "Text",
        text: "Text",
        origin: { def: { zsType: ZsModuleKind.File } },
        deref: () => ZsTypeAlias.create(() => z.string(), owner()).Declare("Text")
    })
    const body = ZsDeclarationProvider.create(() => [reference]).provide({ id: "parent" })
    expect(() => [...body]).toThrow("A reference cannot be yielded as a declaration: Text")
})

describe("proxy", () => {
    const file = ZsWorld.create("root")
        .file(function* () {
            yield this.typeAlias(() => z.string()).Declare("Text")
        })
        .Declare("types.ts")
    const proxy = file.body.proxy(file)

    it("returns the module itself for symActual", () => {
        expect((proxy as any)[symActual]).toBe(file)
    })

    it("returns undefined for other symbols the module lacks", () => {
        expect((proxy as any)[Symbol("other")]).toBeUndefined()
    })
})
