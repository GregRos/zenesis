import {
    ModuleScopedFactory,
    ZsFunction,
    ZsGenericFunction,
    ZsMemberKind,
    ZsDeclMethod,
    ZsDeclProperty,
    ZsTypeVar,
    isClassMember,
    isInterfaceMember,
    isMethod,
    isProperty,
    ZsMemberBody
} from "@lib"
import { z } from "zod"

const fn = ZsFunction.create(z.string()).returns(z.number())
const overloads = [fn]
const callable = fn

it("distinguishes methods from callable properties", () => {
    const method = ZsDeclMethod.create("run", overloads)
    const property = ZsDeclProperty.create("run", callable)

    expect(method.def.zsType).toBe(ZsMemberKind.Method)
    expect(method.def.overloads).toBe(overloads)
    expect(isMethod(method)).toBe(true)
    expect(isProperty(method)).toBe(false)
    expect(isMethod(property)).toBe(false)
    expect(isProperty(property)).toBe(true)
    expect(isInterfaceMember(method)).toBe(true)
    expect(isClassMember(method)).toBe(true)
})

it("mutates method access without replacing the member or its overloads", () => {
    const method = ZsDeclMethod.create("run", overloads)
    const definition = method.def
    const body = ZsMemberBody.create(() => [method])
    const changed = method.access("protected")

    expect(changed).toBe(method)
    expect(method.def).toBe(definition)
    expect([...body.declarations][0]).toBe(method)
    expect(method.def.access).toBe("protected")
    expect(method.def.overloads).toBe(overloads)
    expect(method.access("private")).toBe(method)
    expect([...body.declarations][0].def.access).toBe("private")
})

it("requires methods in class body validation", () => {
    const declaration = new ModuleScopedFactory().Class("Worker", function* () {
        yield this.Method("run", fn)
    })
    const schema = declaration.body.schema

    expect(schema.safeParse({}).success).toBe(false)
    expect(schema.safeParse({ run: undefined }).success).toBe(false)
    expect(
        schema.safeParse({ run: (value: string) => value.length }).success
    ).toBe(true)
    expect(schema.safeParse({ run: 42 }).success).toBe(false)
    expect(declaration.shape.run).toBe(fn)
})

it("builds method nodes and keeps methods in runtime shapes", () => {
    const factory = new ModuleScopedFactory()
    for (const declaration of [
        factory.Class("Worker", function* () {
            yield this.Method("run", fn)
            yield this.Method("overloaded", [fn, fn])
            yield this.Property("callback", callable)
        }),
        factory.Interface("Contract", function* () {
            yield this.Method("run", fn)
            yield this.Method("overloaded", [fn, fn])
            yield this.Property("callback", callable)
        })
    ]) {
        const members = [...(declaration.body as ZsMemberBody).declarations]
        expect(members[0]).toBeInstanceOf(ZsDeclMethod)
        expect(members[1]).toBeInstanceOf(ZsDeclMethod)
        expect(members[2]).toBeInstanceOf(ZsDeclProperty)
        expect(declaration.shape.run).toBe(fn)
        expect(declaration.shape.overloaded).toBe(fn)
        const callback = (value: string) => value.length
        expect(
            declaration.actsLike.safeParse({
                run: callback,
                overloaded: callback,
                callback
            }).success
        ).toBe(true)
        expect(declaration.actsLike.safeParse({ callback }).success).toBe(false)
    }
})

it("accepts generic methods and inherits their shapes", () => {
    const variable = ZsTypeVar.create("T")
    const generic = ZsGenericFunction.create(
        [variable],
        ZsFunction.create(variable.arg).returns(variable.arg)
    )
    const factory = new ModuleScopedFactory()
    const contract = factory.Interface("Contract", function* () {
        yield this.Method("identity", generic)
    })
    const implementation = factory.Class("Worker", function* () {
        yield this.Implements(contract)
    })

    expect(contract.shape.identity).toBe(generic)
    expect(implementation.shape.identity).toBe(contract.shape.identity)
    expect([...implementation.body.declarations]).toHaveLength(1)
    expect([...implementation.body.declarations][0].def).toMatchObject({
        kind: "implements",
        implemented: contract
    })
    expect(
        implementation.actsLike.safeParse({
            identity: (value: unknown) => value
        }).success
    ).toBe(true)
})

it("rejects duplicate names across methods and properties", () => {
    const original = new ModuleScopedFactory().Class("Worker", function* () {
        yield this.Method("run", fn)
    }).body

    expect(
        () => original.add(ZsDeclProperty.create("run", z.string())).shape
    ).toThrow("Duplicate field name run")
    expect(
        () => original.add(ZsDeclMethod.create("run", overloads)).schema
    ).toThrow("Duplicate field name run")
})
