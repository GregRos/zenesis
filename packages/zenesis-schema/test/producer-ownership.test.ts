import { z } from "zod"
import { jest } from "@jest/globals"
import { ZsDeclKind } from "../lib/core/declaration-kind.js"
import { ZsBuilder } from "../lib/_new_2/base.js"
import type { ZsDeclarationLike } from "../lib/_new_2/declarations/provider/provider.js"
import { ZsMemberProvider } from "../lib/_new_2/members/provider/provider.js"
import { MEMBER_SHAPE } from "../lib/_new_2/members/shared.js"
import {
    bindProducer,
    OriginContextTracker,
    REGISTER
} from "../lib/_new_2/owner.js"

// Isolate producer execution from the experimental factory's initialization cycle.
jest.unstable_mockModule(
    "../lib/_new_2/declarations/provider/factory.js",
    () => ({ DeclarationFactory: class {} })
)
const { ZsDeclarationProvider } = await import(
    "../lib/_new_2/declarations/provider/provider.js"
)

class TestDeclarationBuilder extends ZsBuilder<{}> {
    Declare(name: string): ZsDeclarationLike {
        const owner = this._requireDefaultOwner()
        const node = {
            def: { zsType: ZsDeclKind.Value, name, owner, id: "" }
        }
        node.def.id = owner[REGISTER](node)
        return node
    }
}

function declaration(name: string) {
    return new TestDeclarationBuilder({}).Declare(name)
}

function member(name: string) {
    const node = declaration(name)
    return { ...node, [MEMBER_SHAPE]: {} }
}

it("binds declaration producers and lazy iteration without leaking ownership", () => {
    const outer = ZsDeclarationProvider.create(() => [])
    const provider = ZsDeclarationProvider.create(function () {
        expect(OriginContextTracker.current).toBe(provider)
        declaration("local")
        return (function* () {
            expect(OriginContextTracker.current).toBe(provider)
            yield declaration("first")
            expect(OriginContextTracker.current).toBe(provider)
            yield declaration("second")
        })()
    })
    OriginContextTracker.run(outer, () => {
        const iterator = provider[Symbol.iterator]()
        const first = iterator.next().value!
        expect(first.def.owner).toBe(provider)
        expect(first.def.exported).toBe(true)
        expect(OriginContextTracker.current).toBe(outer)
        expect([...iterator].map(node => node.def.name)).toEqual([
            "second",
            "local"
        ])
        expect(OriginContextTracker.current).toBe(outer)
    })
    expect(OriginContextTracker.current).toBeUndefined()
    expect([...provider].map(node => node.def.id)).toEqual(["1", "2", "0"])
})

it("binds composed member producers during calls and lazy iteration", () => {
    const outer = ZsDeclarationProvider.create(() => [])
    const base = ZsMemberProvider.create((self: string) => {
        expect(OriginContextTracker.current).toBe(provider)
        return [member(self)]
    })
    const provider = base.add(function* (self) {
        expect(OriginContextTracker.current).toBe(provider)
        yield member(`${self}More`)
    })
    OriginContextTracker.run(outer, () => {
        const result = provider.provide("field")
        expect(OriginContextTracker.current).toBe(outer)
        const members = [...result.members]
        expect(members.map(member => member.def.name)).toEqual([
            "field",
            "fieldMore"
        ])
        expect(members.map(member => member.def.owner)).toEqual([
            provider,
            provider
        ])
        expect(members.map(member => member.def.id)).toEqual(["0", "1"])
        expect([...result.members]).toEqual(members)
        expect(OriginContextTracker.current).toBe(outer)
    })
    expect(OriginContextTracker.current).toBeUndefined()
})

it("restores the ambient owner when a lazy producer throws", () => {
    const outer = ZsDeclarationProvider.create(() => [])
    const failure = new Error("producer failed")
    const provider = ZsDeclarationProvider.create(function* () {
        expect(OriginContextTracker.current).toBe(provider)
        yield declaration("first")
        throw failure
    })
    OriginContextTracker.run(outer, () => {
        const iterator = provider[Symbol.iterator]()
        iterator.next()
        expect(() => iterator.next()).toThrow(failure)
        expect(OriginContextTracker.current).toBe(outer)
    })
    expect(OriginContextTracker.current).toBeUndefined()
})

it("preserves this, arguments and non-iterable results when binding producers", () => {
    const owner = ZsDeclarationProvider.create(() => [])
    const outer = ZsDeclarationProvider.create(() => [])
    const schema = z.string()
    const receiver = { schema }
    const produce = bindProducer(function (this: typeof receiver, name: string) {
        expect(OriginContextTracker.current).toBe(owner)
        expect(this).toBe(receiver)
        declaration(name)
        return this.schema
    }, owner)
    OriginContextTracker.run(outer, () => {
        expect(produce.call(receiver, "local")).toBe(schema)
        expect(OriginContextTracker.current).toBe(outer)
    })
    expect([...owner].map(node => node.def.name)).toEqual(["local"])
    expect(OriginContextTracker.current).toBeUndefined()
})

it("binds iterator cleanup and restores the owner after return and throw", () => {
    const owner = ZsDeclarationProvider.create(() => [])
    const outer = ZsDeclarationProvider.create(() => [])
    const cleanup = jest.fn()
    const produce = bindProducer(function* () {
        try {
            yield 1
        } finally {
            expect(OriginContextTracker.current).toBe(owner)
            cleanup()
        }
    }, owner)
    OriginContextTracker.run(outer, () => {
        const returned = produce()[Symbol.iterator]()
        returned.next()
        returned.return!()
        expect(OriginContextTracker.current).toBe(outer)
        const thrown = produce()[Symbol.iterator]()
        thrown.next()
        const error = new Error("stop")
        expect(() => thrown.throw!(error)).toThrow(error)
        expect(OriginContextTracker.current).toBe(outer)
    })
    expect(cleanup).toHaveBeenCalledTimes(2)
    expect(OriginContextTracker.current).toBeUndefined()
})
