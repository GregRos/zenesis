import {
    DeclarationFactory,
    OriginContextTracker,
    REGISTER,
    ZsFunction,
    ZsGenericFunction,
    ZsInterface,
    ZsMemberKind,
    ZsMethod,
    ZsProperty,
    ZsTypeVar,
    ZsMemberProvider,
    isZsClassMember,
    isZsInterfaceMember,
    isZsMethod,
    isZsProperty
} from "@lib"
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { zs_member_shape_of, zs_type_of } from "../../_testing/dit-helpers.js"

const owner = { [REGISTER]: () => "0" }
const text = ZsFunction.create(z.string()).returns(z.number())
const number = ZsFunction.create(z.number()).returns(z.string())
const method = ZsMethod.create([text]).Declare("run", owner)
/**
 * A real `ZsMethod` built straight from a def, so tests can use defs the builder rejects (e.g. no
 * overloads).
 */
function fakeMethod(name: string, optional: "optional" | "required", overloads: ZsFunction[]) {
    return new ZsMethod({
        zsType: ZsMemberKind.Method,
        name,
        optional,
        access: "",
        overloads: overloads as [ZsFunction, ...ZsFunction[]],
        owner: OriginContextTracker.current!
    })
}

const contract = ZsInterface.create(function* () {
    yield this.method([text]).Declare("run")
}).Declare("Runnable", owner)

it.each([
    ["single", [text]],
    ["overloaded", [text, number]]
] as const)("creates a %s method", (_label, overloads) => {
    const signatures = [...overloads]
    const member = ZsMethod.create(signatures).Declare("run", owner)
    expect(member).toBeInstanceOf(ZsMethod)
    expect(member).not.toBeInstanceOf(z.ZodType)
    expect(member).toMatchObject({
        def: {
            zsType: ZsMemberKind.Method,
            name: "run",
            overloads: signatures
        }
    })
})

it.each([[text], [text, number]])(
    "applies access without replacing signatures %p",
    (...overloads) => {
        const builder = ZsMethod.create(overloads)
        expect(builder.access("protected").Declare("run", owner).def).toMatchObject({
            access: "protected",
            overloads
        })
        expect(builder.access("private").Declare("run", owner).def).toMatchObject({
            access: "private",
            overloads
        })
    }
)

it("validates a single method and its invocation as the only interface member", () => {
    const parsed = contract.parse({ run: (value: string) => value.length })
    expect(parsed.run("hello")).toBe(5)
    expect(() => Reflect.apply(parsed.run, undefined, [1])).toThrow()
    expect(contract.safeParse({})).toMatchObject({ success: false })
    expect(contract.safeParse({ run: 1 })).toMatchObject({ success: false })
})

it("validates optional methods and reports methods without overloads", () => {
    const provider = ZsMemberProvider.create(() => [
        fakeMethod("run", "optional", [ZsFunction.create().returns(z.string())])
    ])
    const schema = provider.provide({ id: "parent" }).resolveValidator()
    expect(schema.safeParse({})).toMatchObject({ success: true })
    expect(schema.safeParse({ run: () => "ok" })).toMatchObject({ success: true })
    expect(schema.safeParse({ run: "not callable" })).toMatchObject({ success: false })
    const invalid = ZsMemberProvider.create(() => [fakeMethod("empty", "required", [])])
    expect(() => invalid.provide({ id: "parent" }).resolveValidator()).toThrow(
        'Method "empty" requires at least one overload'
    )
})

it("accepts native Zod functions as overloads", () => {
    const fn = z.function({ input: z.tuple([z.string()]), output: z.number() })
    const native = ZsInterface.create(function* () {
        yield this.method([fn]).Declare("run")
    }).Declare("Native", owner)
    expect(native.parse({ run: (value: string) => value.length }).run("hello")).toBe(5)
    expect(native.safeParse({ run: "not callable" })).toMatchObject({ success: false })
})

it("distinguishes methods from callable properties", () => {
    const property = ZsProperty.create(text).Declare("run", owner)
    expect(isZsMethod(method)).toBe(true)
    expect(isZsProperty(method)).toBe(false)
    expect(isZsMethod(property)).toBe(false)
    expect(isZsProperty(property)).toBe(true)
    expect(isZsInterfaceMember(method)).toBe(true)
    expect(isZsClassMember(method)).toBe(true)
})

it("requires methods in class body validation", () => {
    const declaration = new DeclarationFactory(owner)
        .class(function* () {
            yield this.method([text]).Declare("run")
        })
        .Declare("Worker")
    const schema = declaration.body.resolveValidator()

    expect(schema.safeParse({}).success).toBe(false)
    expect(schema.safeParse({ run: undefined }).success).toBe(false)
    expect(schema.safeParse({ run: (value: string) => value.length }).success).toBe(true)
    expect(schema.safeParse({ run: 42 }).success).toBe(false)
    expect([...declaration.members][0].def.overloads[0]).toBe(text)
})

it.each(["class", "interface"] as const)(
    "validates methods, overloaded methods and callable properties together in a %s",
    kind => {
        const factory = new DeclarationFactory(owner)
        const declaration =
            kind === "class"
                ? factory
                      .class(function* () {
                          yield this.method([text]).Declare("run")
                          yield this.method([text, text]).Declare("overloaded")
                          yield this.property(text).Declare("callback")
                      })
                      .Declare("Worker")
                : factory
                      .interface(function* () {
                          yield this.method([text]).Declare("run")
                          yield this.method([text, text]).Declare("overloaded")
                          yield this.property(text).Declare("callback")
                      })
                      .Declare("Contract")
        const callback = (value: string) => value.length
        const parsed = declaration.parse({ run: callback, overloaded: callback, callback })
        expect(parsed.run("hello")).toBe(5)
        expect(parsed.callback("hi")).toBe(2)
        expect(declaration.safeParse({ callback }).success).toBe(false)
        expect(declaration.safeParse({ run: 1, overloaded: callback, callback }).success).toBe(
            false
        )
    }
)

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
            yield this.method([text]).Declare("run")
            yield this.property(z.string()).Declare("run")
        })
        .Declare("Worker")
    const methodAfterMethod = factory
        .class(function* () {
            yield this.method([text]).Declare("run")
            yield this.method([text]).Declare("run")
        })
        .Declare("Other")

    expect(() => propertyAfterMethod.body.resolveValidator()).toThrow(
        'A member named "run" already exists'
    )
    expect(() => methodAfterMethod.body.resolveValidator()).toThrow(
        'A member named "run" already exists'
    )
})

declare.it("infers single and overloaded method contributions", expect => {
    expect(zs_member_shape_of(method)).to_equal(type<{ run: (value: string) => number }>)
    expect(
        zs_member_shape_of(ZsMethod.create([text]).access("private").Declare("run", owner))
    ).to_equal(type<{ run: (value: string) => number }>)
    expect(zs_type_of(contract)).to_equal(type<{ run: (value: string) => number }>)
    const overloaded = ZsMethod.create([text, number]).Declare("run", owner)
    expect(zs_member_shape_of(overloaded)).to_equal(
        type<{
            run: ((value: string) => number) & ((value: number) => string)
        }>
    )
    expect(
        zs_type_of(
            ZsInterface.create(function* () {
                yield this.method([text, number]).Declare("run")
            }).Declare("Overloaded", owner)
        )
    ).to_equal(
        type<{
            run: ((value: string) => number) & ((value: number) => string)
        }>
    )
})

declare.it(
    "keeps access out of the declared type and accepts native and Zenesis overloads",
    expect => {
        const privateMethod = ZsMethod.create([text]).access("private").Declare("run", owner)
        expect(type_of(privateMethod)).to_equal(type<typeof method>)
        const native = z.function({ input: z.tuple([z.string()]), output: z.number() })
        const member = ZsMethod.create([native]).Declare("run", owner)
        expect(zs_member_shape_of(member)).to_equal(type<{ run: (value: string) => number }>)
        const generic = ZsGenericFunction.create([ZsTypeVar.create("T")], text)
        ZsMethod.create([text, generic])
        // @ts-expect-error Method overloads must be function schemas.
        ZsMethod.create([z.string()])
    }
)
