import { jest } from "@jest/globals"
import { ZsClass, ZsMethod, ZsProperty, ZsFunction, ZsDeclKind, REGISTER } from "@lib"
import type { $Get_ClassShape } from "@lib/core/bases/constraints.js"
import { declare, type } from "declare-it"
import { zs_type_of } from "../../_testing/dit-helpers.js"
import { z } from "zod"

type Flat<T> = { [K in keyof T]: T[K] }

const owner = { [REGISTER]: jest.fn(() => "0") }
const fn = ZsFunction.create(z.string()).returns(z.number())
const builder = ZsClass.create(function* () {
    yield ZsProperty.create(z.string()).Declare("name")
    yield ZsProperty.create(z.boolean()).optional().Declare("enabled")
    yield ZsProperty.create(fn).Declare("callback")
    yield ZsMethod.create([fn]).Declare("run")
}, owner)
const declaration = builder.Declare("Worker")

it("creates a class with members and default class flags", () => {
    expect(declaration).toBeInstanceOf(ZsClass)
    expect(declaration.def).toMatchObject({
        type: "custom",
        zsType: ZsDeclKind.Class,
        name: "Worker",
        parent: null,
        abstract: false,
        owner
    })
    expect([...declaration.members].map(member => member.def.name)).toEqual([
        "name",
        "enabled",
        "callback",
        "run"
    ])
})

it("sets the abstract flag without mutating the original builder", () => {
    const abstract = builder.abstract(true)
    expect(abstract).not.toBe(builder)
    expect(abstract.Declare("AbstractWorker").def).toMatchObject({ abstract: true })
    expect(abstract.abstract(false).Declare("ConcreteWorker").def).toMatchObject({
        abstract: false
    })
    expect(builder.Declare("StillConcrete").def).toMatchObject({ abstract: false })
})

it("validates combined property, method, and callable property members", () => {
    const parsed = declaration.parse({
        name: "Ada",
        run: (value: string) => value.length,
        callback: (value: string) => value.length
    })
    expect(parsed).toMatchObject({ name: "Ada" })
    expect(parsed.run("hello")).toBe(5)
    expect(parsed.callback("hi")).toBe(2)
    expect(declaration.safeParse({ name: "Ada", run: 1, callback: 1 })).toMatchObject({
        success: false
    })
    expect(
        declaration.safeParse({
            run: (value: string) => value.length,
            callback: (value: string) => value.length
        })
    ).toMatchObject({ success: false })
})

describe("mixin", () => {
    const base = ZsClass.create(function* () {
        yield ZsProperty.create(z.string()).Declare("name")
    }, owner)
    const active = function* () {
        yield ZsProperty.create(z.boolean()).Declare("active")
    }

    it("appends mixed-in members without changing the original class", () => {
        const original = base.Declare("Original")
        const extended = base.mixin(active).Declare("Extended")
        expect([...extended.members].map(member => member.name)).toEqual(["name", "active"])
        expect([...original.members].map(member => member.name)).toEqual(["name"])
    })

    it("recomputes the body schema after the original class has been evaluated", () => {
        const original = base.Declare("Original")
        const originalSchema = original.body.resolveValidator()
        const extended = base.mixin(active).Declare("Extended")
        const extendedSchema = extended.body.resolveValidator()
        expect(extendedSchema.parse({ name: "Ada", active: true })).toEqual({
            name: "Ada",
            active: true
        })
        expect(extendedSchema.safeParse({ name: "Ada" })).toMatchObject({ success: false })
        expect(original.body.resolveValidator()).toBe(originalSchema)
        expect(originalSchema.safeParse({ name: "Ada" })).toMatchObject({ success: true })
    })

    it("rejects duplicate mixed-in members", () => {
        const duplicate = base
            .mixin(function* () {
                yield ZsProperty.create(z.number()).Declare("name")
            })
            .Declare("Duplicate")
        expect(() => duplicate.body.resolveValidator()).toThrow(
            'A member named "name" already exists'
        )
    })
})

declare.it("infers the full class output before and after abstract", expect => {
    type Worker = {
        name: string
        enabled?: boolean
        callback: (value: string) => number
        run: (value: string) => number
    }
    const abstract = builder.abstract(true).Declare("AbstractWorker")
    expect(type<Flat<z.output<typeof declaration>>>).to_equal(type<Worker>)
    expect(type<Flat<z.output<typeof abstract>>>).to_equal(type<Worker>)
    expect(type<Flat<z.output<ReturnType<typeof declaration.body.resolveValidator>>>>).to_equal(
        type<Worker>
    )
})

declare.it("exposes the class shape and embeds in native Zod objects", expect => {
    type Worker = {
        name: string
        enabled?: boolean
        callback: (value: string) => number
        run: (value: string) => number
    }
    expect(type<Flat<$Get_ClassShape<typeof declaration>>>).to_equal(type<Worker>)
    expect(type<Flat<$Get_ClassShape<typeof declaration.def.members>>>).to_equal(type<Worker>)
    const named = ZsClass.create(function* () {
        yield ZsProperty.create(z.string()).Declare("xyz")
    }, owner).Declare("Named")
    expect(zs_type_of(z.object({ a: named }))).to_equal(type<{ a: { xyz: string } }>)
})
