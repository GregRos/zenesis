import {
    DeclarationFactory,
    REGISTER,
    ZsFunction,
    ZsGenericFunction,
    ZsMemberKind,
    ZsMethod,
    ZsProperty,
    ZsTypeVar,
    isZsClassMember,
    isZsInterfaceMember,
    isZsMethod,
    isZsProperty
} from "@lib"
import { z } from "zod"

const owner = { [REGISTER]: () => "0" }
const fn = ZsFunction.create(z.string()).returns(z.number())
const overloads = [fn]
const callable = fn

it("distinguishes methods from callable properties", () => {
    const method = ZsMethod.create(overloads).Declare("run", owner)
    const property = ZsProperty.create(callable).Declare("run", owner)

    expect(method.def.zsType).toBe(ZsMemberKind.Method)
    expect(method.def.overloads).toBe(overloads)
    expect(isZsMethod(method)).toBe(true)
    expect(isZsProperty(method)).toBe(false)
    expect(isZsMethod(property)).toBe(false)
    expect(isZsProperty(property)).toBe(true)
    expect(isZsInterfaceMember(method)).toBe(true)
    expect(isZsClassMember(method)).toBe(true)
})

it("applies method access without replacing its overloads", () => {
    const builder = ZsMethod.create(overloads)
    const worker = new DeclarationFactory(owner)
        .class(() => [builder.access("protected").Declare("run")])
        .Declare("Worker")
    const [member] = [...worker.members]

    expect(member.def.access).toBe("protected")
    expect(member.def.overloads).toBe(overloads)
    expect(builder.access("private").Declare("run", owner).def.access).toBe("private")
})

it("requires methods in class body validation", () => {
    const declaration = new DeclarationFactory(owner)
        .class(function* () {
            yield this.method([fn]).Declare("run")
        })
        .Declare("Worker")
    const schema = declaration.body.resolveValidator()

    expect(schema.safeParse({}).success).toBe(false)
    expect(schema.safeParse({ run: undefined }).success).toBe(false)
    expect(schema.safeParse({ run: (value: string) => value.length }).success).toBe(true)
    expect(schema.safeParse({ run: 42 }).success).toBe(false)
    expect([...declaration.members][0].def.overloads[0]).toBe(fn)
})

it("builds method nodes and keeps methods in runtime shapes", () => {
    const factory = new DeclarationFactory(owner)
    for (const declaration of [
        factory
            .class(function* () {
                yield this.method([fn]).Declare("run")
                yield this.method([fn, fn]).Declare("overloaded")
                yield this.property(callable).Declare("callback")
            })
            .Declare("Worker"),
        factory
            .interface(function* () {
                yield this.method([fn]).Declare("run")
                yield this.method([fn, fn]).Declare("overloaded")
                yield this.property(callable).Declare("callback")
            })
            .Declare("Contract")
    ]) {
        const members = [...declaration.members]
        expect(members[0]).toBeInstanceOf(ZsMethod)
        expect(members[1]).toBeInstanceOf(ZsMethod)
        expect(members[2]).toBeInstanceOf(ZsProperty)
        expect(members[0].def).toMatchObject({ overloads: [fn] })
        expect(members[1].def).toMatchObject({ overloads: [fn, fn] })
        const callback = (value: string) => value.length
        expect(
            declaration.safeParse({
                run: callback,
                overloaded: callback,
                callback
            }).success
        ).toBe(true)
        expect(declaration.safeParse({ callback }).success).toBe(false)
    }
})

it("accepts generic methods", () => {
    const variable = ZsTypeVar.create("T")
    const generic = ZsGenericFunction.create(
        [variable],
        ZsFunction.create(variable.arg).returns(variable.arg)
    )
    const contract = new DeclarationFactory(owner)
        .interface(function* () {
            yield this.method([generic]).Declare("identity")
        })
        .Declare("Contract")

    expect([...contract.members][0].def).toMatchObject({ overloads: [generic] })
    expect(
        contract.safeParse({
            identity: (value: unknown) => value
        }).success
    ).toBe(true)
})

it("rejects duplicate names across methods and properties", () => {
    const factory = new DeclarationFactory(owner)
    const propertyAfterMethod = factory
        .class(function* () {
            yield this.method([fn]).Declare("run")
            yield this.property(z.string()).Declare("run")
        })
        .Declare("Worker")
    const methodAfterMethod = factory
        .class(function* () {
            yield this.method([fn]).Declare("run")
            yield this.method(overloads).Declare("run")
        })
        .Declare("Other")

    expect(() => propertyAfterMethod.body.resolveValidator()).toThrow(
        'A member named "run" already exists'
    )
    expect(() => methodAfterMethod.body.resolveValidator()).toThrow(
        'A member named "run" already exists'
    )
})
