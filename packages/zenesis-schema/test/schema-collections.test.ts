import {
    ModuleScopedFactory,
    SchemaMap,
    SchemaSet,
    type ZsDeclarable,
    ZsExternalModule,
    ZsTypeAlias,
    ZsValue,
    isDeclarable
} from "@lib"
import { z } from "zod"

it("uses value declaration IDs while continuing to accept external imports", () => {
    const factory = new ModuleScopedFactory()
    const value = factory.Const("count", z.number())
    const clone = new ZsValue({ ...value.def })
    const separate = factory.Const("count", z.number())
    const imported = ZsExternalModule.create("external").import("Entity")
    const map = new SchemaMap<ZsDeclarable, string>([
        [value, "value"],
        [separate, "separate"],
        [imported, "external"]
    ])
    const set = new SchemaSet<ZsDeclarable>([value, clone, separate, imported])

    expect(typeof value.def.id).toBe("number")
    expect(value.def.id).not.toBe(separate.def.id)
    expect(map.get(clone)).toBe("value")
    expect(map.get(imported)).toBe("external")
    expect(set.size).toBe(3)
    expect(set.has(clone)).toBe(true)
    expect([...set][0]).toBe(value)
    expect(isDeclarable(value)).toBe(true)
    expect(isDeclarable(imported)).toBe(true)
})

it("maps metadata clones to one key while keeping distinct declaration IDs separate", () => {
    const schema = ZsTypeAlias.create("Name", () => z.string())
    const clone = schema.meta({ title: "Name" })
    const separate = ZsTypeAlias.create("Name", () => z.string())
    const map = new SchemaMap([
        [schema, "original"],
        [clone, "updated"],
        [separate, "separate"]
    ])

    expect(map.size).toBe(2)
    expect(map.get(schema)).toBe("updated")
    expect(map.get(schema.describe("Name"))).toBe("updated")
    expect(map.get(separate)).toBe("separate")
    expect([...map.keys()][0]).toBe(schema)
    expect([...map.keys()][1]).toBe(separate)
    expect([...map.values()]).toEqual(["updated", "separate"])
    expect([...map][0][0]).toBe(schema)
    expect([...map.entries()][0][1]).toBe("updated")

    expect(map.delete(clone)).toBe(true)
    expect(map.has(schema)).toBe(false)
    expect(map.has(separate)).toBe(true)
    expect(map.delete(schema)).toBe(false)
    map.clear()
    expect(map.size).toBe(0)
})

it("copies schema maps without sharing or exposing mutable entry storage", () => {
    const schema = ZsTypeAlias.create("Name", () => z.string())
    const original = new SchemaMap([[schema, "original"]])
    const copy = new SchemaMap(original)
    const clone = schema.describe("Name")

    expect(copy.set(clone, "updated")).toBe(copy)
    expect(original.get(clone)).toBe("original")
    expect(copy.get(schema)).toBe("updated")
    const entry = [...copy][0]
    entry[1] = "changed"
    expect(copy.get(schema)).toBe("updated")

    const visited: ZsTypeAlias[] = []
    copy.forEach((value, key, map) => {
        visited.push(key)
        expect(value).toBe("updated")
        expect(map).toBe(copy)
    })
    expect(visited).toHaveLength(1)
    expect(visited[0]).toBe(schema)
})

it("sets deduplicate clones and preserve the first declaration instance and order", () => {
    const schema = ZsTypeAlias.create("Name", () => z.string())
    const clone = schema.describe("Name")
    const separate = ZsTypeAlias.create("Name", () => z.string())
    const set = new SchemaSet([schema, clone, separate])

    expect(set.size).toBe(2)
    expect(set.has(clone)).toBe(true)
    expect(set.add(schema.meta({ title: "Name" }))).toBe(set)
    expect([...set][0]).toBe(schema)
    expect([...set][1]).toBe(separate)
    expect([...set.keys()]).toEqual([...set.values()])
    expect([...set.entries()][0][0]).toBe(schema)
    expect([...set.entries()][0][1]).toBe(schema)
    const visited: ZsTypeAlias[] = []
    set.forEach((value, key, collection) => {
        visited.push(value)
        expect(key).toBe(value)
        expect(collection).toBe(set)
    })
    expect(visited[0]).toBe(schema)
    expect(visited[1]).toBe(separate)

    const copy = new SchemaSet(set)
    expect(copy.delete(clone)).toBe(true)
    expect(copy.has(schema)).toBe(false)
    expect(set.has(schema)).toBe(true)
    expect(copy.has(separate)).toBe(true)
    expect(copy.delete(schema)).toBe(false)
    copy.clear()
    expect(copy.size).toBe(0)
})
