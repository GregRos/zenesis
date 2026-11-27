import { jest } from "@jest/globals"
import {
    ZsClass,
    ZsMethod,
    ZsProperty,
    ZsFunction,
    type $Get_ClassShape,
    ZsDeclKind,
    ZsClassBuilder
} from "@lib"
import { declare, type } from "declare-it"
import { zs_type_of, owner } from "@testing"
import { z } from "zod"

type Flat<T> = { [K in keyof T]: T[K] }

const scope = owner()
const fn = ZsFunction.create(z.string()).returns(z.number())
const builder = ZsClass.create(function* () {
    yield ZsProperty.create(z.string()).Declare("name")
    yield ZsProperty.create(z.boolean()).optional().Declare("enabled")
    yield ZsProperty.create(fn).Declare("callback")
    yield ZsMethod.create([fn]).Declare("run")
}, scope)
const declaration = builder.Declare("Worker")

it("creates a class with members and default class flags", () => {
    expect(declaration).toBeInstanceOf(ZsClass)
    expect(declaration.def).toMatchObject({
        zsType: ZsDeclKind.Class,
        name: "Worker",
        parent: null,
        abstract: false,
        owner: scope
    })
    expect([...declaration.members].map(member => member.def.name)).toEqual([
        "name",
        "enabled",
        "callback",
        "run"
    ])
})

describe("mixin", () => {
    const base = ZsClass.create(function* () {
        yield ZsProperty.create(z.string()).Declare("name")
    }, scope)
    const active = function* () {
        yield ZsProperty.create(z.boolean()).Declare("active")
    }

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

declare.it("infers the class instance shape from the declaration and its members", expect => {
    type Worker = {
        name: string
        enabled?: boolean
        callback: (value: string) => number
        run: (value: string) => number
    }
    expect(type<Flat<$Get_ClassShape<typeof declaration>>>).to_equal(type<Worker>)
    expect(type<Flat<$Get_ClassShape<typeof declaration.def.members>>>).to_equal(type<Worker>)
})

it("child returns a concrete class builder extending the class", () => {
    const child = declaration.child(() => [])
    expect(child).toBeInstanceOf(ZsClassBuilder)
    expect(child).toMatchObject({ _attrs: { parent: declaration, abstract: false } })
})
