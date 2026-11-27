import { z } from "zod"
import {
    MemberFactory,
    ZsCallBuilder,
    ZsConstructBuilder,
    ZsConstructorBuilder,
    ZsFunction,
    ZsIndexerBuilder,
    ZsMethodBuilder,
    ZsPropertyBuilder
} from "@lib"
import { owner } from "@testing"

const scope = owner()
const parent = { id: "parent" }
const factory = new MemberFactory(parent, scope)
const fn = ZsFunction.create().returns(z.number())
const type = z.string()
const key = z.string()
const value = z.number()
const args = z.tuple([])

it("exposes its parent as self", () => {
    expect(factory.self).toBe(parent)
})

it("property returns a ZsPropertyBuilder with the type, owned by the factory", () => {
    const builder = factory.property(type)
    expect(builder).toBeInstanceOf(ZsPropertyBuilder)
    expect(builder).toMatchObject({ _attrs: { type }, _extras: { owner: scope } })
})

it("method returns a ZsMethodBuilder with the overloads, owned by the factory", () => {
    const builder = factory.method([fn])
    expect(builder).toBeInstanceOf(ZsMethodBuilder)
    expect(builder).toMatchObject({ _attrs: { overloads: [fn] }, _extras: { owner: scope } })
})

it("indexer returns a ZsIndexerBuilder with the key and value, owned by the factory", () => {
    const builder = factory.indexer(key, value)
    expect(builder).toBeInstanceOf(ZsIndexerBuilder)
    expect(builder).toMatchObject({ _attrs: { key, value }, _extras: { owner: scope } })
})

it("call returns a ZsCallBuilder with the overloads, owned by the factory", () => {
    const builder = factory.call([fn])
    expect(builder).toBeInstanceOf(ZsCallBuilder)
    expect(builder).toMatchObject({ _attrs: { overloads: [fn] }, _extras: { owner: scope } })
})

it("construct returns a ZsConstructBuilder with the overloads, owned by the factory", () => {
    const builder = factory.construct([fn])
    expect(builder).toBeInstanceOf(ZsConstructBuilder)
    expect(builder).toMatchObject({ _attrs: { overloads: [fn] }, _extras: { owner: scope } })
})

it("classConstructor returns a ZsConstructorBuilder with the arguments, owned by the factory", () => {
    const builder = factory.classConstructor(args)
    expect(builder).toBeInstanceOf(ZsConstructorBuilder)
    expect(builder).toMatchObject({ _attrs: { args }, _extras: { owner: scope } })
})
