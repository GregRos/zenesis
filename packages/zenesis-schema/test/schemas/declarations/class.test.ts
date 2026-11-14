import {
    ZsClass,
    ZsMemberBody,
    ZsDeclMethod,
    ZsDeclProperty,
    ZsFunction,
    ZsImplements,
    ZsInterface,
    ZsTypeKind
} from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../d-helpers.js"

const parent = ZsInterface.create(
    "Identified",
    ZsMemberBody.create(() => [ZsDeclProperty.create("id", z.number())])
)
const fn = ZsFunction.create(z.string()).returns(z.number())
const body = ZsMemberBody.create(() => [
    ZsImplements.create(parent, "implements"),
    ZsDeclProperty.create("name", z.string()),
    ZsDeclProperty.create("enabled", z.boolean().optional()),
    ZsDeclProperty.create("callback", fn),
    ZsDeclMethod.create("run", [fn])
])
const declaration = ZsClass.create("Worker", body)

it("creates a class with a body and default class flags", () => {
    expect(declaration).toBeInstanceOf(ZsClass)
    expect(declaration).toMatchObject({
        name: "Worker",
        body,
        def: {
            type: "custom",
            zsType: ZsTypeKind.ZsClass,
            name: "Worker",
            body,
            parent: null,
            abstract: false
        }
    })
})

it("mutates the abstract flag while preserving the class and body", () => {
    const concrete = ZsClass.create("AbstractWorker", body)
    expect(concrete.abstract()).toBe(concrete)
    expect(concrete.def).toMatchObject({ abstract: true, body })
    expect(concrete.abstract(false)).toBe(concrete)
    expect(concrete.def).toMatchObject({ abstract: false, body })
})

it("validates combined property, method, callable property, and inherited members", () => {
    const parsed = declaration.parse({
        id: 1,
        name: "Ada",
        run: (value: string) => value.length,
        callback: (value: string) => value.length,
        extra: "stripped"
    })
    expect(parsed).toMatchObject({ id: 1, name: "Ada" })
    expect(parsed).not.toHaveProperty("extra")
    expect(parsed.run("hello")).toBe(5)
    expect(parsed.callback("hi")).toBe(2)
    expect(
        declaration.safeParse({ id: 1, name: "Ada", run: 1, callback: 1 })
    ).toMatchObject({ success: false })
    expect(
        declaration.safeParse({
            name: "Ada",
            run: (value: string) => value.length,
            callback: (value: string) => value.length
        })
    ).toMatchObject({ success: false })
})

declare.it("infers the full class output before and after abstract", expect => {
    type Worker = {
        id: number
        name: string
        enabled?: boolean
        callback: (value: string) => number
        run: (value: string) => number
    }
    expect(zs_type_of(declaration)).to_equal(type<Worker>)
    expect(zs_type_of(declaration.abstract())).to_equal(type<Worker>)
    expect(zs_type_of(body.schema)).to_equal(type<Worker>)
})
