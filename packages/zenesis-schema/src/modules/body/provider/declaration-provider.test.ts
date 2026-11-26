import { z } from "zod"
import { REGISTER, type ZsOwned, type ZsOwner, type ZsProducerContext } from "@lib/core/owners/owner"
import { OriginContextTracker } from "@lib/core/owners/owner-tracker"
import { ZsValue } from "@lib/declarations/value/value"
import { ZsDeclarationProvider } from "@lib/modules/body/provider/declaration-provider"

function outerOwner(): ZsOwner {
    return { [REGISTER]: () => "outer" }
}

it("executes declaration producers independently with parent-based IDs", () => {
    const outer = outerOwner()
    const parents: ZsOwned[] = []
    const provider = ZsDeclarationProvider.create(({ owner, parent }: ZsProducerContext) => {
        parents.push(parent)
        expect(OriginContextTracker.current).toBe(owner)
        expect(owner).not.toBe(provider)
        ZsValue.create(z.string(), owner).Declare("local")
        return (function* () {
            expect(OriginContextTracker.current).toBe(owner)
            yield ZsValue.create(z.number(), owner).Declare("first")
            expect(OriginContextTracker.current).toBe(owner)
            yield ZsValue.create(z.boolean(), owner).Declare("second")
        })()
    })
    const firstParent = { id: "first" }
    const secondParent = { id: "second" }
    const first = provider.provide(firstParent)
    const second = provider.provide(secondParent)
    OriginContextTracker.run(outer, () => {
        const iterator = first[Symbol.iterator]()
        const declaration = iterator.next().value!
        expect(declaration.id).toBe("first:first")
        expect(declaration.def.exported).toBe(true)
        expect(declaration.def.owner).not.toBe(first)
        expect(OriginContextTracker.current).toBe(outer)
        expect([...second].map(node => node.id)).toEqual([
            "second:first",
            "second:second",
            "second:local"
        ])
        expect([...iterator].map(node => node.id)).toEqual(["first:second", "first:local"])
        expect(OriginContextTracker.current).toBe(outer)
    })
    expect(parents).toEqual([firstParent, secondParent])
    const firstNodes = [...first]
    const secondNodes = [...second]
    expect(firstNodes.map(node => node.id)).toEqual(["first:first", "first:second", "first:local"])
    expect(firstNodes.every(node => node.def.owner === firstNodes[0].def.owner)).toBe(true)
    expect(secondNodes[0].def.owner).not.toBe(firstNodes[0].def.owner)
    expect(firstNodes[2].def.exported).toBeUndefined()
    expect(OriginContextTracker.current).toBeUndefined()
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
