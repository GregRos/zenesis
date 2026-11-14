import { ModuleScopedFactory } from "@lib/containers/module-builder"
import { ZsMemberBody } from "@lib/declarations/classlike/class-body"
import { ZsClass } from "@lib/declarations/classlike/class"
import { ZsInterface } from "@lib/declarations/classlike/interface"
import { ZsEnum } from "@lib/declarations/enum"
import { ZsTypeAlias } from "@lib/declarations/alias"
import { ZsValue, ZsValueKind } from "@lib/declarations/value"
import { ZsStructural } from "@lib/core/misc-node"
import { ZsConstruct } from "@lib/members/construct-signature"
import { ZsConstructor } from "@lib/members/constructor"
import { ZsImplements } from "@lib/members/implements"
import { ZsIndexer } from "@lib/members/indexer"
import { ZsDeclProperty } from "@lib/members/property"
import { z } from "zod"
import { ZsFunction } from "@lib/expressions/function"
import { ZsCall } from "@lib/members/call-signatures"
import { ZsMemberKind, ZsDeclMethod, ZsTypeVar } from "@lib"

it("uses zsType consistently for every structural member definition", () => {
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const overloads = [fn]
    const contract = new ModuleScopedFactory().Interface(
        "Contract",
        function* () {
            yield this.Property("name", z.string())
        }
    )
    const cases = [
        [ZsCall.create(overloads), ZsMemberKind.CallSignature],
        [ZsDeclProperty.create("name", z.string()), ZsMemberKind.Property],
        [ZsDeclMethod.create("run", overloads), ZsMemberKind.Method],
        [ZsIndexer.create(z.string(), z.number()), ZsMemberKind.Indexer],
        [ZsConstructor.create(z.tuple([])), ZsMemberKind.Constructor],
        [ZsConstruct.create(overloads), ZsMemberKind.ConstructSignature],
        [ZsImplements.create(contract, "implements"), ZsMemberKind.Implements],
        [ZsTypeVar.create("T"), ZsMemberKind.TypeVar]
    ] as const

    for (const [node, kind] of cases) {
        expect(node.def.zsType).toBe(kind)
        expect(node.def).not.toHaveProperty("type")
    }
    expect(new Set(cases.map(([node]) => node.def.zsType))).toEqual(
        new Set(Object.values(ZsMemberKind))
    )
})

it("stores structural definitions", () => {
    const definition = { name: "field" }
    class StructuralNode extends ZsStructural<typeof definition> {}
    const node = new StructuralNode(definition)

    expect(node.def).toBe(definition)
})

it("exposes class body definitions without changing object validation", () => {
    const declaration = new ModuleScopedFactory().Class("Named", function* () {
        yield this.Property("name", z.string())
    })
    const body = declaration.body

    expect(body.def.definition().schema).toBe(body.schema)
    expect(body.schema.parse({ name: "Ada", external: true })).toEqual({
        name: "Ada"
    })
    expect(body.schema.safeParse({ external: true }).success).toBe(false)
})

it("creates aliases, values, and enums", () => {
    const alias = ZsTypeAlias.create("Text", () => z.string())
    const value = ZsValue.create("count", ZsValueKind.const, z.number())
    const color = ZsEnum.create("Color", { Red: "red", Blue: "blue" } as const)

    expect(alias.name).toBe("Text")
    expect(alias.parse("word")).toBe("word")
    expect(() => alias.parse(1)).toThrow()
    expect(value.name).toBe("count")
    expect(value.annotation).toBeInstanceOf(z.ZodNumber)
    expect(color.name).toBe("Color")
    expect(color.parse("red")).toBe("red")
    expect(() => color.parse("green")).toThrow()
})

it("mutates property access while preserving its schema and identity", () => {
    const schema = z.number().optional().readonly()
    const property = ZsDeclProperty.create("age", schema)
    const definition = property.def
    const body = ZsMemberBody.create(() => [property])
    const changed = property.access("protected")

    expect(changed).toBe(property)
    expect(property.def).toBe(definition)
    expect([...body.declarations][0]).toBe(property)
    expect(property.def.access).toBe("protected")
    expect(property.def.innerType).toBe(schema)
    expect(body.schema.safeParse({}).success).toBe(true)
    expect(property.access("private")).toBe(property)
})

it("builds class bodies and combines inherited shapes", () => {
    const factory = new ModuleScopedFactory()
    const contract = factory.Interface("HasName", function* () {
        yield this.Property("name", z.string())
    })
    const parent = factory.Class("Parent", function* () {
        yield this.Property("id", z.number())
    })
    const body = ZsMemberBody.create(function* () {
        yield ZsDeclProperty.create("enabled", z.boolean())
        yield ZsImplements.create(contract, "implements")
    })
    const extendedBody = body.add(ZsDeclProperty.create("active", z.boolean()))

    expect(contract).toBeInstanceOf(ZsInterface)

    expect([...body.declarations]).toHaveLength(2)
    expect(body.implements).toEqual([contract])
    expect(extendedBody.shape).toHaveProperty("active")
    expect(body.shape).not.toHaveProperty("active")
    expect(parent.shape).toEqual({ id: expect.any(z.ZodNumber) })
})

it("creates member definitions and overload signatures", () => {
    const args = z.tuple([z.string()])
    const overload = ZsFunction.create(z.string()).returns(z.number())
    const overloads = [overload]
    const combinedOverloads = ZsCall.create([overload, overload])
    const constructor = ZsConstructor.create(args)
    const indexer = ZsIndexer.create(z.string(), z.number())
    const construct = ZsConstruct.create(overloads)

    expect(constructor.def.args).toBe(args)
    expect(indexer.def.keyType).toBeInstanceOf(z.ZodString)
    expect(indexer.def.valueType).toBeInstanceOf(z.ZodNumber)
    expect(construct.def.overloads).toBe(overloads)
    expect(combinedOverloads.def.overloads).toEqual([overload, overload])
    const implemented = new ModuleScopedFactory().Interface(
        "HasId",
        function* () {
            yield this.Property("id", z.number())
        }
    )
    expect(ZsImplements.create(implemented, "implements").shape).toEqual({
        id: expect.any(z.ZodNumber)
    })
})

it("recomputes added properties after the original body has been evaluated", () => {
    const original = new ModuleScopedFactory().Class("Original", function* () {
        yield this.Property("name", z.string())
    }).body
    const originalSchema = original.schema
    const originalShape = original.shape
    const extended = original.add(ZsDeclProperty.create("active", z.boolean()))

    expect(extended.shape.active).toBeInstanceOf(z.ZodBoolean)
    expect(extended.schema.parse({ name: "Ada", active: true })).toEqual({
        name: "Ada",
        active: true
    })
    expect(extended.schema.safeParse({ name: "Ada" }).success).toBe(false)
    expect(original.shape).toBe(originalShape)
    expect(original.schema).toBe(originalSchema)
    expect(original.shape).not.toHaveProperty("active")
})

it("recomputes implemented shapes and rejects duplicate added properties", () => {
    const factory = new ModuleScopedFactory()
    const original = factory.Class("Original", function* () {
        yield this.Property("name", z.string())
    }).body
    const contract = factory.Interface("HasId", function* () {
        yield this.Property("id", z.number())
    })
    const extended = original.add(ZsImplements.create(contract, "extends"))
    const duplicate = original.add(ZsDeclProperty.create("name", z.number()))

    expect(extended.implements).toEqual([contract])
    expect(extended.schema.parse({ name: "Ada", id: 1 })).toEqual({
        name: "Ada",
        id: 1
    })
    expect(original.implements).toEqual([])
    expect(() => duplicate.schema).toThrow("Duplicate field name name in class")
})
