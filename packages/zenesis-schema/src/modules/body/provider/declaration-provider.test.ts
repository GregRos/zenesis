import { z } from "zod"
import {
    type ZsOwned,
    type ZsOwner,
    type ZsProducerContext,
    OriginContextTracker,
    ZsValue,
    ZsDeclarationProvider
} from "@lib"
import { owner } from "@testing"
describe("declaration producers", () => {
    function setup() {
        const parents: ZsOwned[] = []
        const provider = ZsDeclarationProvider.create(({ owner, parent }: ZsProducerContext) => {
            parents.push(parent)
            ZsValue.create(z.string(), owner).Declare("local")
            return (function* () {
                yield ZsValue.create(z.number(), owner).Declare("first")
                yield ZsValue.create(z.boolean(), owner).Declare("second")
            })()
        })
        const firstParent = { id: "first" }
        const secondParent = { id: "second" }
        return {
            parents,
            firstParent,
            secondParent,
            first: provider.provide(firstParent),
            second: provider.provide(secondParent)
        }
    }

    it("restores the ambient owner between and after iterations", () => {
        const outer = owner()
        const { first } = setup()
        OriginContextTracker.run(outer, () => {
            const iterator = first[Symbol.iterator]()
            iterator.next()
            expect(OriginContextTracker.current).toBe(outer)
            expect([...iterator]).toHaveLength(2)
            expect(OriginContextTracker.current).toBe(outer)
        })
    })

    it("passes each parent to the producer", () => {
        const { parents, firstParent, secondParent, first, second } = setup()
        ;[...first, ...second]
        expect(parents).toEqual([firstParent, secondParent])
    })

    it("prefixes IDs with the parent, listing yielded declarations before local ones", () => {
        const { first, second } = setup()
        expect([...first].map(node => node.id)).toEqual([
            "first:first",
            "first:second",
            "first:local"
        ])
        expect([...second].map(node => node.id)).toEqual([
            "second:first",
            "second:second",
            "second:local"
        ])
    })

    it("iterates bodies independently of each other", () => {
        const { first, second } = setup()
        const iterator = first[Symbol.iterator]()
        expect(iterator.next().value!.id).toBe("first:first")
        expect([...second].map(node => node.id)).toEqual([
            "second:first",
            "second:second",
            "second:local"
        ])
        expect([...iterator].map(node => node.id)).toEqual(["first:second", "first:local"])
    })

    it("marks yielded declarations as exported and local ones as not", () => {
        const { first } = setup()
        const [yielded, , local] = [...first]
        expect(yielded.def.exported).toBe(true)
        expect(local.def.exported).toBeUndefined()
    })
})

it("restores the ambient owner when a lazy producer throws", () => {
    const outer = owner()
    const failure = new Error("producer failed")
    const provider = ZsDeclarationProvider.create(function* () {
        yield ZsValue.create(z.string()).Declare("first")
        throw failure
    })
    OriginContextTracker.run(outer, () => {
        const iterator = provider.provide({ id: "parent" })[Symbol.iterator]()
        iterator.next()
        expect(() => iterator.next()).toThrow(failure)
        expect(OriginContextTracker.current).toBe(outer)
    })
})

describe("add", () => {
    const produce = () => []

    it("returns a new provider with the given producer", () => {
        const provider = ZsDeclarationProvider.create(() => [])
        const added = provider.add(produce)
        expect(added).not.toBe(provider)
        expect(added.def.produce).toBe(produce)
    })

    it("takes the producer of a given provider", () => {
        const given = ZsDeclarationProvider.create(produce)
        expect(ZsDeclarationProvider.create(() => []).add(given).def.produce).toBe(produce)
    })
})
