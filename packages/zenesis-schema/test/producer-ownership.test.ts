import { __INTERNAL__ } from "@lib/symbols"
import { z } from "zod"
import { jest } from "@jest/globals"
import { declare, type } from "declare-it"
import { ZsMemberKind } from "@lib/members/kinds"
import { ZsDeclarationProvider } from "@lib/modules/body/provider/declaration-provider"
import { ZsTypeAlias } from "@lib/declarations/type-alias/type-alias"
import { ZsValue } from "@lib/declarations/value/value"
import { ZsConstructor } from "@lib/members/constructor/constructor"
import { ZsProperty } from "@lib/members/property/property"
import { ZsIndexer } from "@lib/members/indexer/indexer"
import { ZsMethod } from "@lib/members/method/method"
import { ZsFunction } from "@lib/expressions/function/function"
import { ZsGenericFunction } from "@lib/expressions/function/generic-function"
import { ZsTypeVar } from "@lib/core/generics/type-var"
import type { $Get_MemberShape } from "@lib/core/constraints"
import { ZsMemberProvider } from "@lib/declarations/body/member-provider"
import {
    type ZsOwner,
    type ZsOwned,
    type ZsProducerContext,
    REGISTER
} from "@lib/core/owners/owner"
import { bindProducer, OriginContextTracker } from "@lib/core/owners/owner-tracker"
import { ZsMemberBody } from "@lib/declarations/body/membered-body"

function outerOwner(): ZsOwner {
    return { [REGISTER]: () => "outer" }
}

function fakeMethod(name: string, optional: "optional" | "required", overloads: ZsFunction[]) {
    const owner = OriginContextTracker.current!
    const def = {
        zsType: ZsMemberKind.Method,
        name,
        optional,
        overloads,
        owner,
        id: ""
    }
    const member = {
        [__INTERNAL__]: { memberShape: { [name]: () => "" } },
        def,
        get name() {
            return def.name
        }
    }
    def.id = owner[REGISTER](member)
    return member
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
    const firstParent = { id: "first", def: { id: "first" } }
    const secondParent = { id: "second", def: { id: "second" } }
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
    expect(parents[0]).toBe(firstParent)
    expect(parents[1]).toBe(secondParent)
    const firstNodes = [...first]
    const secondNodes = [...second]
    expect(firstNodes.map(node => node.id)).toEqual(["first:first", "first:second", "first:local"])
    expect(firstNodes.every(node => node.def.owner === firstNodes[0].def.owner)).toBe(true)
    expect(secondNodes[0].def.owner).not.toBe(firstNodes[0].def.owner)
    expect(firstNodes[2].def.exported).toBeUndefined()
    expect(parents).toHaveLength(2)
    expect(OriginContextTracker.current).toBeUndefined()
})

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
        const first = provider.provide({ id: "first", def: { id: "first" } })
        expect(OriginContextTracker.current).toBe(outer)
        const second = provider.provide({ id: "second", def: { id: "second" } })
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
    const parent = { id: "parent", def: { id: "parent" } }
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

it("builds and caches a strict schema with optional properties and safe field names", () => {
    const produce = jest.fn(function* () {
        yield ZsProperty.create(z.string()).Declare("name")
        yield ZsProperty.create(z.number()).optional().Declare("count")
        yield ZsProperty.create(z.string()).optional().Declare("constructor")
        yield ZsProperty.create(z.string()).optional().Declare("__proto__")
        yield ZsConstructor.create(z.tuple([])).Declare()
    })
    const result = ZsMemberProvider.create(produce).provide({
        id: "parent",
        def: { id: "parent" }
    })
    expect(produce).not.toHaveBeenCalled()
    const schema = result.resolveValidator()
    expect(result.resolveValidator()).toBe(schema)
    expect(produce).toHaveBeenCalledTimes(1)
    expect(schema.parse({ name: "test", constructor: "valid" })).toEqual({
        name: "test",
        constructor: "valid"
    })
    expect(schema.safeParse({ name: "test", count: "bad" }).success).toBe(false)
    expect(schema.safeParse({}).success).toBe(false)
    expect(schema.safeParse({ name: "test", extra: true }).success).toBe(false)
    const input = JSON.parse('{"name":"test","__proto__":"valid","constructor":"valid"}')
    expect(schema.safeParse(input).success).toBe(true)
})

it("rejects duplicate member names, foreign members and double yields", () => {
    const duplicate = ZsMemberProvider.create(function* () {
        yield ZsProperty.create(z.string()).Declare("run")
        yield fakeMethod("run", "required", [ZsFunction.create().returns(z.string())])
    })
    expect(() => [...duplicate.provide({ id: "parent", def: { id: "parent" } })]).toThrow(
        'A member named "run" already exists'
    )
    const unnamed = ZsMemberProvider.create(function* () {
        yield ZsIndexer.create(z.string(), z.number()).Declare()
        yield ZsIndexer.create(z.string(), z.string()).Declare()
    })
    expect([...unnamed.provide({ id: "parent", def: { id: "parent" } })]).toHaveLength(2)
    const repeated = ZsMemberProvider.create(function* () {
        const member = ZsProperty.create(z.string()).Declare("same")
        yield member
        yield new ZsProperty({ ...member.def })
    })
    expect(() => [...repeated.provide({ id: "parent", def: { id: "parent" } })]).toThrow(
        'Member "parent.same" was yielded more than once'
    )
    const foreignMember = ZsProperty.create(z.string()).Declare("foreign", outerOwner())
    const foreign = ZsMemberProvider.create(() => [foreignMember])
    expect(() => [...foreign.provide({ id: "parent", def: { id: "parent" } })]).toThrow(
        "belongs to a different owner"
    )
})

it("validates optional method fields and reports missing overloads", () => {
    const provider = ZsMemberProvider.create(() => [
        fakeMethod("run", "optional", [ZsFunction.create().returns(z.string())])
    ])
    const schema = provider.provide({ id: "parent", def: { id: "parent" } }).resolveValidator()
    expect(schema.safeParse({}).success).toBe(true)
    expect(schema.safeParse({ run: () => "ok" }).success).toBe(true)
    expect(schema.safeParse({ run: "not callable" }).success).toBe(false)
    const invalid = ZsMemberProvider.create(() => [fakeMethod("empty", "required", [])])
    expect(() =>
        invalid.provide({ id: "parent", def: { id: "parent" } }).resolveValidator()
    ).toThrow('Method "empty" requires at least one overload')
})

it("accepts native Zod functions as method overloads", () => {
    const fn = z.function({ input: z.tuple([z.string()]), output: z.number() })
    const provider = ZsMemberProvider.create(() => [ZsMethod.create([fn]).Declare("run")])
    const schema = provider.provide({ id: "parent", def: { id: "parent" } }).resolveValidator()
    const result = schema.parse({ run: (value: string) => value.length })
    expect(result.run("hello")).toBe(5)
    expect(schema.safeParse({ run: "not callable" }).success).toBe(false)
})

declare.it("infers native and Zenesis function overloads", expect => {
    const native = z.function({ input: z.tuple([z.string()]), output: z.number() })
    const member = ZsMethod.create([native]).Declare("run", outerOwner())
    expect(type<$Get_MemberShape<typeof member>>).to_equal(type<{ run: (value: string) => number }>)
    const legacy = ZsFunction.create(z.string()).returns(z.number())
    const generic = ZsGenericFunction.create([ZsTypeVar.create("T")], legacy)
    ZsMethod.create([legacy, generic])
    // @ts-expect-error Method overloads must be function schemas.
    ZsMethod.create([z.string()])
})

it("allows indexed keys while validating declared properties and every indexer", () => {
    const provider = ZsMemberProvider.create(function* () {
        yield ZsProperty.create(z.number()).Declare("count")
        yield ZsIndexer.create(z.string(), z.number()).Declare()
        yield ZsIndexer.create(z.string(), z.number().nonnegative()).Declare()
    })
    const schema = provider.provide({ id: "parent", def: { id: "parent" } }).resolveValidator()
    expect(schema.parse({ count: 1, extra: 2 })).toEqual({ count: 1, extra: 2 })
    expect(schema.safeParse({ count: 1, extra: "bad" }).success).toBe(false)
    expect(schema.safeParse({ count: 1, extra: -1 }).success).toBe(false)
    expect(schema.safeParse({ extra: 2 }).success).toBe(false)
})

it("keeps declaration lookups separate even when invoked again for the same parent", () => {
    const definition = jest.fn(() => z.string())
    const provider = ZsDeclarationProvider.create(() => [
        ZsTypeAlias.create(definition).Declare("Thing")
    ])
    const parent = { id: "parent", def: { id: "parent" } }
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
    const parent = { id: "parent", def: { id: "parent" } }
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
    const declarations = [...provider.provide({ id: "parent", def: { id: "parent" } })]
    expect(declarations).toHaveLength(1)
    expect(declarations[0].def.id).toBe("parent:Name")
    expect(declarations[0].def.exported).toBe(true)
    expect(declarations[0]).toMatchObject({ description: "exported clone" })

    const repeated = ZsDeclarationProvider.create(function* () {
        const node = ZsTypeAlias.create(() => z.string()).Declare("Name")
        yield node
        yield node.describe("same declaration")
    })
    expect(() => [...repeated.provide({ id: "parent", def: { id: "parent" } })]).toThrow(
        'Declaration "Name" was yielded more than once'
    )
})

it("retains per-invocation collision, ownership and double-yield checks", () => {
    const collision = ZsDeclarationProvider.create(function* () {
        yield ZsValue.create(z.string()).Declare("same")
        yield ZsValue.create(z.number()).Declare("same")
    })
    expect(() => [...collision.provide({ id: "parent", def: { id: "parent" } })]).toThrow(
        'A declaration named "same" already exists'
    )
    const repeated = ZsDeclarationProvider.create(function* () {
        const node = ZsValue.create(z.string()).Declare("same")
        yield node
        yield node
    })
    expect(() => [...repeated.provide({ id: "parent", def: { id: "parent" } })]).toThrow(
        'Declaration "same" was yielded more than once'
    )
    const foreignNode = ZsValue.create(z.string(), outerOwner()).Declare("foreign")
    const foreign = ZsDeclarationProvider.create(() => [foreignNode])
    expect(() => [...foreign.provide({ id: "parent", def: { id: "parent" } })]).toThrow(
        "belongs to a different owner"
    )
})

it("restores the ambient owner when a lazy producer throws", () => {
    const outer = outerOwner()
    const failure = new Error("producer failed")
    const provider = ZsDeclarationProvider.create(function* () {
        yield ZsValue.create(z.string()).Declare("first")
        throw failure
    })
    OriginContextTracker.run(outer, () => {
        const iterator = provider
            .provide({ id: "parent", def: { id: "parent" } })
            [Symbol.iterator]()
        iterator.next()
        expect(() => iterator.next()).toThrow(failure)
        expect(OriginContextTracker.current).toBe(outer)
    })
    expect(OriginContextTracker.current).toBeUndefined()
})

it("preserves this, arguments and non-iterable results when binding producers", () => {
    const owner = outerOwner()
    const outer = outerOwner()
    const schema = z.string()
    const receiver = { schema }
    const produce = bindProducer(function (this: typeof receiver, name: string) {
        expect(OriginContextTracker.current).toBe(owner)
        expect(this).toBe(receiver)
        expect(name).toBe("local")
        return this.schema
    }, owner)
    OriginContextTracker.run(outer, () => {
        expect(produce.call(receiver, "local")).toBe(schema)
        expect(OriginContextTracker.current).toBe(outer)
    })
    expect(OriginContextTracker.current).toBeUndefined()
})

it("binds iterator cleanup and restores the owner after return and throw", () => {
    const owner = outerOwner()
    const outer = outerOwner()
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
