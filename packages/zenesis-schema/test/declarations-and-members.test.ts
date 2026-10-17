import { ModuleScopedFactory } from "@lib/containers/module-builder"
import { ZsClassBody } from "@lib/declarations/classlike/class-body"
import { ZsClass } from "@lib/declarations/classlike/class"
import { ZsInterface } from "@lib/declarations/classlike/interface"
import { ZsEnum } from "@lib/declarations/enum"
import { ZsTypeAlias } from "@lib/declarations/alias"
import { ZsValue, ZsValueKind } from "@lib/declarations/value"
import { ZsStructural } from "@lib/core/misc-node"
import { ZsDeclConstructSignature } from "@lib/members/construct-signature"
import { ZsDeclConstructor } from "@lib/members/constructor"
import { ZsImplements } from "@lib/members/implements"
import { ZsIndexer } from "@lib/members/indexer"
import { ZsDeclProperty } from "@lib/members/property"
import { z } from "zod"
import { ZsFunction } from "@lib/expressions/function"
import { ZsDeclCallSignatures } from "@lib/members/call-signatures"
import { ZsMemberKind, ZsDeclMethod, ZsTypeVar } from "@lib"

it("uses member consistently for every member definition", () => {
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const overloads = ZsDeclCallSignatures.create(() => [fn])
    const contract = new ModuleScopedFactory().Interface(
        "Contract",
        function* () {
            yield this.Property("name", z.string())
        }
    )
    const cases = [
        [overloads, ZsMemberKind.ZsCallSignatures],
        [ZsDeclProperty.create("name", z.string()), ZsMemberKind.ZsProperty],
        [ZsDeclMethod.create("run", overloads), ZsMemberKind.ZsMethod],
        [ZsIndexer.create(z.string(), z.number()), ZsMemberKind.ZsIndexer],
        [ZsImplements.create(contract), ZsMemberKind.ZsImplements],
        [ZsDeclConstructor.create(z.tuple([])), ZsMemberKind.ZsConstructor],
        [
            ZsDeclConstructSignature.create(overloads),
            ZsMemberKind.ZsConstructSignature
        ],
        [ZsTypeVar.create("T"), ZsMemberKind.ZsTypeVar]
    ] as const

    for (const [node, kind] of cases) {
        expect(node.def.member).toBe(kind)
    }
    expect(new Set(cases.map(([node]) => node.def.member))).toEqual(
        new Set(Object.values(ZsMemberKind))
    )
})

it("stores structural definitions", () => {
    const definition = { name: "field" }
    const node = new ZsStructural(definition)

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

it("modifies properties immutably", () => {
    const property = ZsDeclProperty.create("age", z.number())
    const optional = property.optional().access("protected").readonly()

    expect(property.def.innerType).toBeInstanceOf(z.ZodNumber)
    expect(property.def.access).toBe("public")
    expect(optional.name).toBe("age")
    expect(optional.scope).toBe("class")
    expect(optional.def.access).toBe("protected")
    expect(optional.valueType).toBeInstanceOf(z.ZodReadonly)
    expect(optional.valueType.safeParse(undefined).success).toBe(true)
})

it("builds class bodies and combines inherited shapes", () => {
    const factory = new ModuleScopedFactory()
    const contract = factory.Interface("HasName", function* () {
        yield this.Property("name", z.string())
    })
    const parent = factory.Class("Parent", function* () {
        yield this.Property("id", z.number())
    })
    const body = ZsClassBody.create(function* () {
        yield ZsDeclProperty.create("enabled", z.boolean())
        yield ZsImplements.create(contract)
    }, parent)
    const child = parent.child("Child", body)
    const extendedBody = body.add(ZsDeclProperty.create("active", z.boolean()))

    expect(contract).toBeInstanceOf(ZsInterface)
    expect(child).toBeInstanceOf(ZsClass)
    expect(child.shape).toEqual({
        enabled: expect.any(z.ZodBoolean),
        name: expect.any(z.ZodString)
    })
    expect(child.actsLike.parse({ enabled: true, name: "Ada" })).toEqual({
        enabled: true,
        name: "Ada"
    })
    expect(() => child.actsLike.parse({ enabled: true })).toThrow()
    expect(child.abstract().def.abstract).toBe(true)
    expect(child.abstract(false).def.abstract).toBe(false)
    expect([...body.declarations]).toHaveLength(2)
    expect(body.implements).toEqual([contract])
    expect(extendedBody.shape).toHaveProperty("active")
    expect(body.shape).not.toHaveProperty("active")
    expect(parent.shape).toEqual({ id: expect.any(z.ZodNumber) })
})

it("creates member definitions and overload signatures", () => {
    const args = z.tuple([z.string()])
    const overload = ZsFunction.create(z.string()).returns(z.number())
    const overloads = ZsDeclCallSignatures.create(() => [overload])
    const combinedOverloads = ZsDeclCallSignatures.create(() => [
        overload,
        overload
    ])
    const constructor = ZsDeclConstructor.create(args)
    const indexer = ZsIndexer.create(z.string().optional(), z.number())
    const construct = ZsDeclConstructSignature.create(overloads)

    expect(constructor.def.args).toBe(args)
    expect(indexer.def.keyType).toBeInstanceOf(z.ZodOptional)
    expect(indexer.def.valueType).toBeInstanceOf(z.ZodNumber)
    expect(construct.def.overloads).toBe(overloads)
    expect(combinedOverloads.def.overloads).toEqual([overload, overload])
    const implemented = new ModuleScopedFactory().Interface(
        "HasId",
        function* () {
            yield this.Property("id", z.number())
        }
    )
    expect(ZsImplements.create(implemented).shape).toEqual({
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
    const extended = original.add(ZsImplements.create(contract))
    const duplicate = original.add(ZsDeclProperty.create("name", z.number()))

    expect(extended.implements).toEqual([contract])
    expect(extended.schema.parse({ name: "Ada", id: 1 })).toEqual({
        name: "Ada",
        id: 1
    })
    expect(original.implements).toEqual([])
    expect(() => duplicate.schema).toThrow("Duplicate field name name in class")
})
