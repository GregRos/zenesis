import { jest } from "@jest/globals"
import { z } from "zod"
import {
    REGISTER,
    DeclarationFactory,
    ZsClass,
    ZsInterface,
    ZsEnum,
    ZsTypeAlias,
    ZsValue,
    ZsStruct,
    ZsConstruct,
    ZsConstructor,
    ZsIndexer,
    ZsProperty,
    ZsFunction,
    ZsCall,
    ZsMemberKind,
    ZsMethod,
    ZsTypeVar
} from "@lib"

function owner() {
    return { [REGISTER]: jest.fn(() => "0") }
}

it("uses zsType consistently for every structural member definition", () => {
    const scope = owner()
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const overloads = [fn]
    const cases = [
        [ZsCall.create(overloads, scope).Declare(), ZsMemberKind.CallSignature],
        [ZsProperty.create(z.string(), scope).Declare("name"), ZsMemberKind.Property],
        [ZsMethod.create(overloads, scope).Declare("run"), ZsMemberKind.Method],
        [ZsIndexer.create(z.string(), z.number(), scope).Declare(), ZsMemberKind.Indexer],
        [ZsConstructor.create(z.tuple([]), scope).Declare(), ZsMemberKind.Constructor],
        [ZsConstruct.create(overloads, scope).Declare(), ZsMemberKind.ConstructSignature],
        [ZsTypeVar.create("T"), ZsMemberKind.TypeVar]
    ] as const

    for (const [node, kind] of cases) {
        expect(node.def.zsType).toBe(kind)
        expect(node).not.toBeInstanceOf(z.ZodType)
    }
    expect(new Set(cases.map(([node]) => node.def.zsType))).toEqual(
        new Set(Object.values(ZsMemberKind).filter(kind => kind !== ZsMemberKind.Implements))
    )
})

it("stores structural definitions", () => {
    const definition = { name: "field" }
    class StructuralNode extends ZsStruct<typeof definition> {}
    const node = new StructuralNode(definition)

    expect(node.def).toEqual(definition)
})

it("exposes class bodies whose schema backs the declaration", () => {
    const declaration = new DeclarationFactory(owner())
        .class(function* () {
            yield this.property(z.string()).Declare("name")
        })
        .Declare("Named")
    const body = declaration.body

    expect(declaration.actsLike).toBe(body.schema)
    expect(body.schema.parse({ name: "Ada" })).toEqual({ name: "Ada" })
    expect(body.schema.safeParse({ external: true }).success).toBe(false)
})

it("creates aliases, values, and enums", () => {
    const scope = owner()
    const alias = ZsTypeAlias.create(() => z.string(), scope).Declare("Text")
    const value = ZsValue.create(z.number(), scope).style("const").Declare("count")
    const color = ZsEnum.create({ Red: "red", Blue: "blue" } as const, scope).Declare("Color")

    expect(alias.def.name).toBe("Text")
    expect(alias.parse("word")).toBe("word")
    expect(() => alias.parse(1)).toThrow()
    expect(value.name).toBe("count")
    expect(value.annotation).toBeInstanceOf(z.ZodNumber)
    expect(color.name).toBe("Color")
    expect(color.parse("red")).toBe("red")
    expect(() => color.parse("green")).toThrow()
})

it("changes property access while preserving its schema", () => {
    const schema = z.number().optional().readonly()
    const builder = ZsProperty.create(schema)
    const changed = builder.access("protected")
    const declaration = ZsClass.create(function* () {
        yield changed.Declare("age")
    }, owner()).Declare("Person")
    const [property] = declaration.members

    expect(changed).not.toBe(builder)
    expect(property.def).toMatchObject({ access: "protected", type: schema })
    expect(declaration.body.schema.safeParse({}).success).toBe(true)
})

it("builds class members and combines mixed-in members", () => {
    const factory = new DeclarationFactory(owner())
    const contract = factory
        .interface(function* () {
            yield this.property(z.string()).Declare("name")
        })
        .Declare("HasName")
    const base = factory.class(function* () {
        yield this.property(z.boolean()).Declare("enabled")
        yield this.property(z.number()).Declare("id")
    })
    const original = base.Declare("Base")
    const extended = base
        .mixin(function* () {
            yield ZsProperty.create(z.boolean()).Declare("active")
        })
        .Declare("Extended")

    expect(contract).toBeInstanceOf(ZsInterface)
    expect([...original.members]).toHaveLength(2)
    expect([...extended.members].map(member => member.def.name)).toEqual([
        "enabled",
        "id",
        "active"
    ])
    expect([...original.members].map(member => member.def.name)).not.toContain("active")
})

it("creates member definitions and overload signatures", () => {
    const scope = owner()
    const args = z.tuple([z.string()])
    const overload = ZsFunction.create(z.string()).returns(z.number())
    const overloads = [overload]
    const combinedOverloads = ZsCall.create([overload], scope).add([overload]).Declare()
    const constructor = ZsConstructor.create(args, scope).Declare()
    const indexer = ZsIndexer.create(z.string(), z.number(), scope).Declare()
    const construct = ZsConstruct.create(overloads, scope).Declare()

    expect(constructor.def.args).toBe(args)
    expect(indexer.def.key).toBeInstanceOf(z.ZodString)
    expect(indexer.def.value).toBeInstanceOf(z.ZodNumber)
    expect(construct.def.overloads).toBe(overloads)
    expect(combinedOverloads.def.overloads).toEqual([overload, overload])
})

it("recomputes mixed-in properties after the original class has been evaluated", () => {
    const builder = new DeclarationFactory(owner()).class(function* () {
        yield this.property(z.string()).Declare("name")
    })
    const original = builder.Declare("Original")
    const originalSchema = original.body.schema
    const extended = builder
        .mixin(function* () {
            yield ZsProperty.create(z.boolean()).Declare("active")
        })
        .Declare("Extended")

    expect(extended.body.schema.parse({ name: "Ada", active: true })).toEqual({
        name: "Ada",
        active: true
    })
    expect(extended.body.schema.safeParse({ name: "Ada" }).success).toBe(false)
    expect(original.body.schema).toBe(originalSchema)
    expect(original.body.schema.safeParse({ name: "Ada" }).success).toBe(true)
})

it("rejects duplicate mixed-in properties", () => {
    const duplicate = new DeclarationFactory(owner())
        .class(function* () {
            yield this.property(z.string()).Declare("name")
        })
        .mixin(function* () {
            yield ZsProperty.create(z.number()).Declare("name")
        })
        .Declare("Duplicate")

    expect(() => duplicate.body.schema).toThrow('A member named "name" already exists')
})
