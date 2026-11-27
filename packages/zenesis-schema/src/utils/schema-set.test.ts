import { jest } from "@jest/globals"
import { REGISTER, SchemaSet, ZsTypeAlias } from "@lib"
import { z } from "zod"

function owner() {
    let counter = 0
    return { [REGISTER]: jest.fn(() => `${counter++}`) }
}

function setup() {
    const scope = owner()
    const schema = ZsTypeAlias.create(() => z.string()).Declare("Name", scope)
    const clone = schema.describe("Name")
    const separate = ZsTypeAlias.create(() => z.string()).Declare("Name", scope)
    const set = new SchemaSet([schema, clone, separate])
    return { schema, clone, separate, set }
}

it("deduplicates clones and keeps the first declaration instance", () => {
    const { schema, clone, set } = setup()
    expect(set.get(clone.id)).toBe(schema)
    expect(set.get("missing")).toBeUndefined()
    expect(set.size).toBe(2)
    expect(set.has(clone)).toBe(true)
    expect(set.add(schema.meta({ title: "Name" }))).toBe(set)
    expect([...set][0]).toBe(schema)
})

it("iterates keys, values and entries in first-insertion order", () => {
    const { schema, separate, set } = setup()
    expect([...set][1]).toBe(separate)
    expect([...set.keys()]).toEqual([...set.values()])
    expect([...set.entries()][0][0]).toBe(schema)
    expect([...set.entries()][0][1]).toBe(schema)
})

it("passes value, value and the set to forEach in order", () => {
    const { schema, separate, set } = setup()
    const visited: ZsTypeAlias[] = []
    set.forEach((value, key, collection) => {
        visited.push(value)
        expect(key).toBe(value)
        expect(collection).toBe(set)
    })
    expect(visited).toEqual([schema, separate])
})

it("copies without sharing storage", () => {
    const { schema, clone, set } = setup()
    const copy = new SchemaSet(set)
    copy.delete(clone)
    expect(copy.has(schema)).toBe(false)
    expect(set.has(schema)).toBe(true)
})

it("deletes by ID and clears", () => {
    const { schema, clone, separate, set } = setup()
    expect(set.delete(clone)).toBe(true)
    expect(set.has(schema)).toBe(false)
    expect(set.has(separate)).toBe(true)
    expect(set.delete(schema)).toBe(false)
    set.clear()
    expect(set.size).toBe(0)
})
