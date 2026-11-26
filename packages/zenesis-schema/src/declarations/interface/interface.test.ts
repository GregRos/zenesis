import { jest } from "@jest/globals"
import {
    DeclarationFactory,
    ZsInterface,
    ZsFunction,
    ZsDeclKind,
    REGISTER,
    type $Get_ClassShape
} from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"

type Flat<T> = { [K in keyof T]: T[K] }

const owner = { [REGISTER]: jest.fn(() => "0") }
const fn = ZsFunction.create(z.string()).returns(z.number())
const declaration = ZsInterface.create(function* () {
    yield this.property(z.string()).Declare("name")
    yield this.property(z.boolean()).optional().Declare("enabled")
    yield this.property(fn).Declare("callback")
    yield this.method([fn]).Declare("run")
}, owner).Declare("Contract")

it("creates an interface with its members", () => {
    expect(declaration).toBeInstanceOf(ZsInterface)
    expect(declaration.def).toMatchObject({
        type: "custom",
        zsType: ZsDeclKind.Interface,
        name: "Contract",
        extends: [],
        owner
    })
    expect([...declaration.members].map(member => member.def.name)).toEqual([
        "name",
        "enabled",
        "callback",
        "run"
    ])
})

it("validates combined members", () => {
    const parsed = declaration.parse({
        name: "Ada",
        enabled: true,
        callback: (value: string) => value.length,
        run: (value: string) => value.length
    })
    expect(parsed).toMatchObject({ name: "Ada", enabled: true })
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

declare.it("infers the full interface output and body schema", expect => {
    type Contract = {
        name: string
        enabled?: boolean
        callback: (value: string) => number
        run: (value: string) => number
    }
    expect(type<Flat<z.output<typeof declaration>>>).to_equal(type<Contract>)
    expect(type<Flat<z.output<ReturnType<typeof declaration.body.resolveValidator>>>>).to_equal(
        type<Contract>
    )
})

declare.it(
    "exposes the interface shape and rejects type-alias instantiations as heritage",
    expect => {
        type Contract = {
            name: string
            enabled?: boolean
            callback: (value: string) => number
            run: (value: string) => number
        }
        expect(type<Flat<$Get_ClassShape<typeof declaration>>>).to_equal(type<Contract>)
        const alias = new DeclarationFactory(owner)
            .forall("T")
            .typeAlias((_, { T }) => T)
            .Declare("Value")
        ZsInterface.create(function* () {}, owner)
            // @ts-expect-error Type-alias instantiations are not shaped heritage types.
            .extends(alias.make(z.string()))
    }
)
