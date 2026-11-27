import { jest } from "@jest/globals"
import { z } from "zod"
import {
    REGISTER,
    type ZsOwner,
    type ZsProducerContext,
    OriginContextTracker,
    ZsMemberProvider,
    ZsMemberBody,
    ZsMemberKind,
    ZsConstructor,
    ZsProperty
} from "@lib"
function outerOwner(): ZsOwner {
    return { [REGISTER]: () => "outer" }
}

describe("composed member producers", () => {
    function setup() {
        const contexts: ZsProducerContext[] = []
        const base = ZsMemberProvider.create((context: ZsProducerContext) => {
            contexts.push(context)
            return [ZsProperty.create(z.string(), context.owner).Declare("first")]
        })
        const provider = base.add(function* (context) {
            contexts.push(context)
            yield ZsConstructor.create(z.tuple([]), context.owner).Declare()
            yield ZsProperty.create(z.number(), context.owner).Declare("second")
            yield ZsConstructor.create(z.tuple([]), context.owner).Declare()
        })
        return { contexts, provider }
    }

    it("shares one context across composed producers within a call", () => {
        const { contexts, provider } = setup()
        const members = [...provider.provide({ id: "first" }).members]
        expect(contexts).toHaveLength(2)
        expect(contexts[0]).toBe(contexts[1])
        expect(contexts[0].parent.id).toBe("first")
        expect(members.every(member => member.def.owner === members[0].def.owner)).toBe(true)
        expect(members[0].def.owner).not.toBe(provider)
    })

    it("uses a fresh context and owner for every call", () => {
        const { contexts, provider } = setup()
        const firstMembers = [...provider.provide({ id: "first" }).members]
        const secondMembers = [...provider.provide({ id: "second" }).members]
        expect(contexts[2]).toBe(contexts[3])
        expect(contexts[0]).not.toBe(contexts[2])
        expect(contexts[0].owner).not.toBe(contexts[2].owner)
        expect(secondMembers[0].def.owner).not.toBe(firstMembers[0].def.owner)
    })

    it("numbers members across composed producers and restarts for every call", () => {
        const { provider } = setup()
        for (const id of ["first", "second"]) {
            expect([...provider.provide({ id }).members].map(member => member.id)).toEqual([
                `${id}.first`,
                `${ZsMemberKind.Constructor}_1`,
                `${id}.second`,
                `${ZsMemberKind.Constructor}_3`
            ])
        }
    })

    it("caches members of a provided body", () => {
        const { provider } = setup()
        const body = provider.provide({ id: "first" })
        expect([...body.members]).toEqual([...body.members])
    })

    it("restores the ambient owner after providing and iterating", () => {
        const outer = outerOwner()
        const { provider } = setup()
        OriginContextTracker.run(outer, () => {
            const body = provider.provide({ id: "first" })
            expect(OriginContextTracker.current).toBe(outer)
            expect([...body.members]).toHaveLength(4)
            expect(OriginContextTracker.current).toBe(outer)
        })
        expect(OriginContextTracker.current).toBeUndefined()
    })
})

describe("member bodies", () => {
    function setup() {
        const producer = jest.fn(({ owner, parent }: ZsProducerContext) => [
            ZsProperty.create(z.string(), owner).Declare(parent.id)
        ])
        const provider = ZsMemberProvider.create(producer)
        const parent = { id: "parent" }
        return {
            producer,
            parent,
            first: provider.provide(parent),
            second: provider.provide(parent)
        }
    }

    it("binds the body to its parent", () => {
        const { parent, first } = setup()
        expect(first).toBeInstanceOf(ZsMemberBody)
        expect(first.def.parent).toBe(parent)
    })

    it("runs the producer lazily with its owner and parent", () => {
        const { producer, parent, first } = setup()
        expect(producer).not.toHaveBeenCalled()
        const [member] = first
        expect(member.id).toBe("parent.parent")
        expect(producer).toHaveBeenCalledTimes(1)
        expect(producer.mock.calls[0][0]).toEqual({ owner: member.def.owner, parent })
    })

    it("caches the members of each body", () => {
        const { producer, first } = setup()
        const [member] = first
        expect([...first.members]).toEqual([member])
        expect([...first]).toEqual([member])
        expect(producer).toHaveBeenCalledTimes(1)
    })

    it("produces separate members for each body of the same parent", () => {
        const { producer, first, second } = setup()
        const [member] = first
        const [other] = second
        expect(producer).toHaveBeenCalledTimes(2)
        expect(other.id).toBe(member.id)
        expect(other).not.toBe(member)
        expect(other.def.owner).not.toBe(member.def.owner)
    })
})
