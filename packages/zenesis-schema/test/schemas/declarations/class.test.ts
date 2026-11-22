import { jest } from "@jest/globals"
import { ZsClass, ZsMethod, ZsProperty, ZsFunction, ZsDeclKind, REGISTER } from "@lib"
import { declare, type } from "declare-it"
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
    expect(type<Flat<z.output<ReturnType<typeof declaration.body.resolveValidator>>>>).to_equal(type<Worker>)
})
