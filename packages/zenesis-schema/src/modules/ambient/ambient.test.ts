import { declare, type } from "declare-it"
import { z } from "zod"
import {
    _ZsInstantiation,
    isZsAmbient,
    isZsClassExtensible,
    isZsPossiblyGeneric,
    isZsReferableType,
    isZsDeclarable,
    ZsAmbient,
    ZsTypeKind,
    ZsWorld
} from "@lib"
import { zs_type_of } from "@testing"

it("creates ambient types owned by the world", () => {
    const world = ZsWorld.create("root")
    const thing = world.ambient("Thing")
    expect(thing).toBeInstanceOf(ZsAmbient)
    expect(thing.name).toBe("Thing")
    expect(thing.id).toBe("root:ambient:Thing")
    expect(thing.origin).toBe(world)
    expect(thing.def.zsType).toBe(ZsTypeKind.ZsAmbient)
})

it("keeps an ambient section that returns the same type for the same name", () => {
    const world = ZsWorld.create("root")
    const thing = world.ambient("Thing")
    expect(world.ambient("Thing")).toBe(thing)
    const other = world.ambient("Other")
    expect([...world.ambients]).toEqual([
        ["Thing", thing],
        ["Other", other]
    ])
    expect(ZsWorld.create("other").ambient("Thing")).not.toBe(thing)
})

it("does not treat ambients as files", () => {
    const world = ZsWorld.create("root")
    world.ambient("Thing")
    expect(world.files).toHaveLength(0)
    world.file(() => []).Declare("Thing.ts")
    expect(world.files).toHaveLength(1)
})

it("rejects registering a second ambient with the same name", () => {
    const world = ZsWorld.create("root")
    world.ambient("Thing")
    expect(() => ZsAmbient.create("Thing", world)).toThrow("already exists")
})

it("is referable, extensible and possibly generic, but not declarable", () => {
    const thing = ZsWorld.create("root").ambient("Thing")
    expect(isZsAmbient(thing)).toBe(true)
    expect(isZsReferableType(thing)).toBe(true)
    expect(isZsClassExtensible(thing)).toBe(true)
    expect(isZsPossiblyGeneric(thing)).toBe(true)
    expect(isZsDeclarable(thing)).toBe(false)
})

it("accepts any value and can be instantiated", () => {
    const thing = ZsWorld.create("root").ambient("Thing")
    expect(thing.parse(42)).toBe(42)
    const instance = thing.make(z.string())
    expect(instance).toBeInstanceOf(_ZsInstantiation)
    expect(instance.def.generic).toBe(thing)
    expect(() => Reflect.apply(thing.make, thing, [])).toThrow("require at least one type argument")
})

declare.it("carries its declared shape", expect => {
    const thing = ZsWorld.create("root").ambient<{ value: string }>("Thing")
    expect(zs_type_of(thing)).to_equal(type<{ value: string }>)
})
