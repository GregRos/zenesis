import { jest } from "@jest/globals"
import { z } from "zod"
import { REGISTER, type ZsOwner, type ZsProducerContext } from "@lib/core/owners/owner"
import { OriginContextTracker } from "@lib/core/owners/owner-tracker"
import { ZsMemberProvider } from "@lib/declarations/body/member-provider"
import { ZsMemberBody } from "@lib/declarations/body/membered-body"
import { ZsMemberKind } from "@lib/members/kinds"
import { ZsConstructor } from "@lib/members/constructor/constructor"
import { ZsProperty } from "@lib/members/property/property"

function outerOwner(): ZsOwner {
    return { [REGISTER]: () => "outer" }
}

it("shares registration across composed members and resets it for every call", () => {
    const outer = outerOwner()
    const contexts: ZsProducerContext[] = []
    const base = ZsMemberProvider.create((context: ZsProducerContext) => {
        const { owner, parent } = context
        contexts.push(context)
        expect(parent.id).toBeTruthy()
        return [ZsProperty.create(z.string(), owner).Declare("first")]
    })
    const provider = base.add(function* (context) {
        contexts.push(context)
        yield ZsConstructor.create(z.tuple([]), context.owner).Declare()
        yield ZsProperty.create(z.number(), context.owner).Declare("second")
        yield ZsConstructor.create(z.tuple([]), context.owner).Declare()
    })
    OriginContextTracker.run(outer, () => {
        const first = provider.provide({ id: "first" })
        expect(OriginContextTracker.current).toBe(outer)
        const second = provider.provide({ id: "second" })
        const firstMembers = [...first.members]
        const secondMembers = [...second.members]
        expect(firstMembers.map(member => member.id)).toEqual([
            "first.first",
            `${ZsMemberKind.Constructor}_1`,
            "first.second",
            `${ZsMemberKind.Constructor}_3`
        ])
        expect(secondMembers.map(member => member.id)).toEqual([
            "second.first",
            `${ZsMemberKind.Constructor}_1`,
            "second.second",
            `${ZsMemberKind.Constructor}_3`
        ])
        expect(firstMembers.every(member => member.def.owner === firstMembers[0].def.owner)).toBe(
            true
        )
        expect(firstMembers[0].def.owner).not.toBe(provider)
        expect(secondMembers[0].def.owner).not.toBe(firstMembers[0].def.owner)
        expect([...first.members]).toEqual(firstMembers)
        expect(OriginContextTracker.current).toBe(outer)
    })
    expect(contexts[0]).toBe(contexts[1])
    expect(contexts[2]).toBe(contexts[3])
    expect(contexts[0].owner).not.toBe(contexts[2].owner)
    expect(OriginContextTracker.current).toBeUndefined()
})

it("binds member results to their parent and lazily caches each invocation", () => {
    const producer = jest.fn(({ owner, parent }: ZsProducerContext) => [
        ZsProperty.create(z.string(), owner).Declare(parent.id)
    ])
    const provider = ZsMemberProvider.create(producer)
    const parent = { id: "parent" }
    const first = provider.provide(parent)
    const second = provider.provide(parent)
    expect(first).toBeInstanceOf(ZsMemberBody)
    expect(first.def.parent).toBe(parent)
    expect(producer).not.toHaveBeenCalled()
    const [member] = first
    expect(member.id).toBe("parent.parent")
    expect([...first.members]).toEqual([member])
    expect([...first]).toEqual([member])
    expect(producer).toHaveBeenCalledTimes(1)
    expect(producer.mock.calls[0][0]).toEqual({ owner: member.def.owner, parent })
    const [other] = second
    expect(producer).toHaveBeenCalledTimes(2)
    expect(other.id).toBe(member.id)
    expect(other).not.toBe(member)
    expect(other.def.owner).not.toBe(member.def.owner)
})
