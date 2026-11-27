import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { _ZsInstantiation, ZsWorld, ZsDeclKind } from "@lib"
import { zs_type_of } from "@testing"

function importOf() {
    return ZsWorld.create("root").external("library").import<{ value: string }>("Imported")
}

it("gives external imports a name, a discriminator, and an ID naming their module", () => {
    const imported = importOf()
    expect(imported.id).toBe(`{ Imported } from "library"`)
    expect(imported.name).toBe("Imported")
    expect(imported.def.zsType).toBe(ZsDeclKind.ExternalImport)
})

it("gives same-named imports from same-named external modules the same ID", () => {
    const world = ZsWorld.create("root")
    const first = world.external("library").import("Entity")
    const second = world.external("library").import("Entity")
    expect(first.id).toBe(`{ Entity } from "library"`)
    expect(second.id).toBe(first.id)
    expect(world.external("other").import("Entity").id).not.toBe(first.id)
})

describe("external instantiations", () => {
    function setup() {
        const imported = importOf()
        const first = z.literal("hello")
        const second = z.number()
        return { imported, first, second, instance: imported.make(first, second) }
    }

    it("retains the generic and its arguments", () => {
        const { imported, first, second, instance } = setup()
        expect(instance).toBeInstanceOf(_ZsInstantiation)
        expect(instance.def.generic).toBe(imported)
        expect(instance.def.args).toEqual([first, second])
    })

    it("accepts any value, like the import itself", () => {
        const { imported, instance } = setup()
        expect(imported.parse(42)).toBe(42)
        expect(instance.parse(42)).toBe(42)
    })

    it("accepts undefined inside native Zod objects", () => {
        const { instance } = setup()
        expect(z.object({ value: instance }).parse({ value: undefined })).toEqual({
            value: undefined
        })
    })

    it("requires at least one type argument at runtime", () => {
        const { imported } = setup()
        expect(() => Reflect.apply(imported.make, imported, [])).toThrow(
            "require at least one type argument"
        )
    })
})

declare.it("infers the import name and declared type", expect => {
    const imported = importOf()
    expect(type_of(imported.name)).to_equal(type<string>)
    expect(zs_type_of(imported)).to_equal(type<{ value: string }>)
})

declare.it("infers instantiation metadata of external imports", expect => {
    const imported = importOf()
    const instance = imported.make(z.literal("hello"), z.number())
    expect(type_of(instance.def.generic)).to_equal(type<typeof imported>)
    expect(type_of(instance.def.args)).to_equal(type<z.ZodType[]>)
    expect(zs_type_of(instance)).to_equal(type<{ value: string }>)
})

declare.it("requires an argument for external instantiations", () => {
    const imported = importOf()
    // @ts-expect-error External instantiations require an argument.
    imported.make()
})

it("exposes its module as origin", () => {
    const module = ZsWorld.create("root").external("library")
    expect(module.import("Imported").origin).toBe(module)
})

it("accepts any value, since its shape is unknown at runtime", () => {
    const imported = ZsWorld.create("root").external("library").import("Anything")
    expect(imported.parse(1)).toBe(1)
    expect(imported.parse("one")).toBe("one")
})
