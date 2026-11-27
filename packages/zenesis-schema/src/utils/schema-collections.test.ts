import { jest } from "@jest/globals"
import {
    DeclarationFactory,
    REGISTER,
    SchemaMap,
    SchemaSet,
    type ZsDeclarable,
    ZsExternalImport,
    ZsExternalModule,
    ZsTypeAlias,
    ZsTypeArg,
    ZsTypeVar,
    ZsValue
} from "@lib"
import { z } from "zod"

function owner() {
    let counter = 0
    return { [REGISTER]: jest.fn(() => `${counter++}`) }
}

describe("type argument keys", () => {
    function setup() {
        const variable = ZsTypeVar.create("T").extends(z.string())
        const argument = variable.arg
        const clone = argument.describe("T")
        const separate = ZsTypeVar.create("T").arg
        const created = ZsTypeArg.create(variable)
        return { argument, clone, separate, created }
    }

    it("gives each type argument its own ID and keeps it through metadata clones", () => {
        const { argument, clone, separate, created } = setup()
        expect(typeof argument.id).toBe("string")
        expect(clone.id).toBe(argument.id)
        expect(new Set([argument.id, separate.id, created.id]).size).toBe(3)
    })

    it("keeps the constraint when cloned with metadata", () => {
        const { clone } = setup()
        expect(clone.parse("value")).toBe("value")
        expect(clone.safeParse(42).success).toBe(false)
    })
})

it("uses value declaration IDs and also accepts external imports", () => {
    const factory = new DeclarationFactory(owner())
    const value = factory.const(z.number()).Declare("count")
    const clone = new ZsValue({ ...value.def })
    const separate = factory.const(z.number()).Declare("count")
    const imported = ZsExternalImport.create("Entity", ZsExternalModule.create("X"))
    const map = new SchemaMap<ZsDeclarable, string>([
        [value, "value"],
        [separate, "separate"],
        [imported, "external"]
    ])

    expect(typeof value.id).toBe("string")
    expect(value.id).not.toBe(separate.id)
    expect(map.get(clone)).toBe("value")
    expect(map.get(imported)).toBe("external")
})

describe("SchemaMap", () => {
    function setup() {
        const scope = owner()
        const schema = ZsTypeAlias.create(() => z.string()).Declare("Name", scope)
        const clone = schema.meta({ title: "Name" })
        const separate = ZsTypeAlias.create(() => z.string()).Declare("Name", scope)
        const map = new SchemaMap([
            [schema, "original"],
            [clone, "updated"],
            [separate, "separate"]
        ])
        return { schema, clone, separate, map }
    }

    it("maps metadata clones to one key while keeping distinct declaration IDs separate", () => {
        const { schema, separate, map } = setup()
        expect(map.size).toBe(2)
        expect(map.get(schema)).toBe("updated")
        expect(map.get(schema.describe("Name"))).toBe("updated")
        expect(map.get(separate)).toBe("separate")
    })

    it("iterates keys, values and entries in first-insertion order", () => {
        const { schema, separate, map } = setup()
        expect([...map.keys()][0]).toBe(schema)
        expect([...map.keys()][1]).toBe(separate)
        expect([...map.values()]).toEqual(["updated", "separate"])
        expect([...map][0][0]).toBe(schema)
        expect([...map.entries()][0][1]).toBe("updated")
    })

    it("deletes by ID and clears", () => {
        const { schema, clone, separate, map } = setup()
        expect(map.delete(clone)).toBe(true)
        expect(map.has(schema)).toBe(false)
        expect(map.has(separate)).toBe(true)
        expect(map.delete(schema)).toBe(false)
        map.clear()
        expect(map.size).toBe(0)
    })

    it("copies without sharing or exposing mutable entry storage", () => {
        const schema = ZsTypeAlias.create(() => z.string()).Declare("Name", owner())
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
})

describe("SchemaSet", () => {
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
})
