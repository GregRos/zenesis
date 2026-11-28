import { jest } from "@jest/globals"
import { DeclarationFactory, ZsInterface, ZsFunction, type $Get_ClassShape, ZsDeclKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { owner } from "@testing"

type Flat<T> = { [K in keyof T]: T[K] }

const scope = owner()
const fn = ZsFunction.create(z.string()).returns(z.number())
const declaration = ZsInterface.create(function* () {
    yield this.property(z.string()).Declare("name")
    yield this.property(z.boolean()).optional().Declare("enabled")
    yield this.property(fn).Declare("callback")
    yield this.method([fn]).Declare("run")
}, scope).Declare("Contract")

it("creates an interface with its members", () => {
    expect(declaration).toBeInstanceOf(ZsInterface)
    expect(declaration.def).toMatchObject({
        zsType: ZsDeclKind.Interface,
        name: "Contract",
        extends: [],
        owner: scope
    })
    expect([...declaration.members].map(member => member.def.name)).toEqual([
        "name",
        "enabled",
        "callback",
        "run"
    ])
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

declare.it("infers the interface shape from the declaration", expect => {
    type Contract = {
        name: string
        enabled?: boolean
        callback: (value: string) => number
        run: (value: string) => number
    }
    expect(type<Flat<$Get_ClassShape<typeof declaration>>>).to_equal(type<Contract>)
})

declare.it("rejects type-alias instantiations as heritage", () => {
    const alias = new DeclarationFactory(scope)
        .forall("T")
        .typeAlias(({ vars: { T } }) => T)
        .Declare("Value")
    ZsInterface.create(function* () {}, scope)
        // @ts-expect-error Type-alias instantiations are not shaped heritage types.
        .extends(alias.make(z.string()))
})
