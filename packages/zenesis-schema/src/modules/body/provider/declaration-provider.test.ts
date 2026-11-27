import { z } from "zod"
import {
    REGISTER,
    type ZsOwned,
    type ZsOwner,
    type ZsProducerContext,
    OriginContextTracker,
    ZsValue,
    ZsDeclarationProvider
} from "@lib"
function outerOwner(): ZsOwner {
    return { [REGISTER]: () => "outer" }
}

describe("declaration producers", () => {
    function setup() {
        const parents: ZsOwned[] = []
        const contexts: { owner: ZsOwner; current: ZsOwner | undefined }[] = []
        const provider = ZsDeclarationProvider.create(({ owner, parent }: ZsProducerContext) => {
            parents.push(parent)
            contexts.push({ owner, current: OriginContextTracker.current })
            ZsValue.create(z.string(), owner).Declare("local")
            return (function* () {
                contexts.push({ owner, current: OriginContextTracker.current })
                yield ZsValue.create(z.number(), owner).Declare("first")
                contexts.push({ owner, current: OriginContextTracker.current })
                yield ZsValue.create(z.boolean(), owner).Declare("second")
            })()
        })
        const firstParent = { id: "first" }
        const secondParent = { id: "second" }
        return {
            provider,
            parents,
            contexts,
            firstParent,
            secondParent,
            first: provider.provide(firstParent),
            second: provider.provide(secondParent)
        }
    }

    it("runs the producer with its owner as the origin context", () => {
        const { provider, contexts, first } = setup()
        expect([...first]).toHaveLength(3)
        expect(contexts).toHaveLength(3)
        for (const { owner, current } of contexts) {
            expect(current).toBe(owner)
            expect(owner).not.toBe(provider)
        }
    })

    it("restores the ambient owner between and after iterations", () => {
        const outer = outerOwner()
        const { first } = setup()
        OriginContextTracker.run(outer, () => {
            const iterator = first[Symbol.iterator]()
            iterator.next()
            expect(OriginContextTracker.current).toBe(outer)
            expect([...iterator]).toHaveLength(2)
            expect(OriginContextTracker.current).toBe(outer)
        })
        expect(OriginContextTracker.current).toBeUndefined()
    })

    it("passes each parent to the producer and derives IDs from it, yielded first and local last", () => {
        const { parents, firstParent, secondParent, first, second } = setup()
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
        expect(parents).toEqual([firstParent, secondParent])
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

    it("gives each provided body its own owner", () => {
        const { first, second } = setup()
        const firstNodes = [...first]
        const secondNodes = [...second]
        expect(firstNodes.every(node => node.def.owner === firstNodes[0].def.owner)).toBe(true)
        expect(firstNodes[0].def.owner).not.toBe(first)
        expect(secondNodes[0].def.owner).not.toBe(firstNodes[0].def.owner)
    })

    it("marks yielded declarations as exported and local ones as not", () => {
        const { first } = setup()
        const [yielded, , local] = [...first]
        expect(yielded.def.exported).toBe(true)
        expect(local.def.exported).toBeUndefined()
    })
})

it("restores the ambient owner when a lazy producer throws", () => {
    const outer = outerOwner()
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
    expect(OriginContextTracker.current).toBeUndefined()
})
