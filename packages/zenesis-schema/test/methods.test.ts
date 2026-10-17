import {
    ModuleScopedFactory,
    ZsFunction,
    ZsGenericFunction,
    ZsMemberKind,
    ZsDeclMethod,
    ZsDeclCallSignatures,
    ZsDeclProperty,
    ZsTypeVar,
    isClassMember,
    isInterfaceMember,
    isMethod,
    isProperty
} from "@lib"
import { z } from "zod"

const fn = ZsFunction.create(z.string()).returns(z.number())
const overloads = ZsDeclCallSignatures.create(() => [fn])
const callable = fn

it("distinguishes methods from callable properties", () => {
    const method = ZsDeclMethod.create("run", overloads)
    const property = ZsDeclProperty.create("run", callable)

    expect(method.def.member).toBe(ZsMemberKind.ZsMethod)
    expect(method.def.overloads).toBe(overloads)
    expect(method.valueType).toBe(fn)
    expect(method.scope).toBe("class")
    expect(isMethod(method)).toBe(true)
    expect(isProperty(method)).toBe(false)
    expect(isMethod(property)).toBe(false)
    expect(isProperty(property)).toBe(true)
    expect(isInterfaceMember(method)).toBe(true)
    expect(isClassMember(method)).toBe(true)
})

it("modifies methods immutably without wrapping their overloads", () => {
    const method = ZsDeclMethod.create("run", overloads)
    const optional = method.optional().access("protected").optional()

    expect(method.def.optional).toBe(false)
    expect(method.def.access).toBe("public")
    expect(optional.name).toBe("run")
    expect(optional.def.optional).toBe(true)
    expect(optional.def.access).toBe("protected")
    expect(optional.def.overloads).toBe(overloads)
    expect(optional.valueType).toBeInstanceOf(z.ZodOptional)
    expect(optional.valueType.unwrap()).toBe(fn)
    expect(optional.valueType.safeParse(undefined).success).toBe(true)
})

it("builds method nodes and keeps methods in runtime shapes", () => {
    const factory = new ModuleScopedFactory()
    for (const declaration of [
        factory.Class("Worker", function* () {
            yield this.Method("run", fn)
            yield this.Method("maybe", [fn, fn]).optional()
            yield this.Property("callback", callable)
        }),
        factory.Interface("Contract", function* () {
            yield this.Method("run", fn)
            yield this.Method("maybe", [fn, fn]).optional()
            yield this.Property("callback", callable)
        })
    ]) {
        const members = [...declaration.body.declarations]
        expect(members[0]).toBeInstanceOf(ZsDeclMethod)
        expect(members[1]).toBeInstanceOf(ZsDeclMethod)
        expect(members[2]).toBeInstanceOf(ZsDeclProperty)
        expect(declaration.shape.run).toBe(fn)
        expect(declaration.shape.maybe).toBeInstanceOf(z.ZodOptional)
        const callback = (value: string) => value.length
        expect(
            declaration.actsLike.safeParse({ run: callback, callback }).success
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
        yield this.AutoImplements(contract)
    })

    expect(contract.shape.identity).toBe(generic)
    expect(implementation.shape.identity).toBe(contract.shape.identity)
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
