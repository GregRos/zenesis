import {
    AnyZodTuple,
    ModuleScopedFactory,
    ZsClass,
    ZsClassBody,
    ZsDeclCallSignatures,
    ZsDeclConstructor,
    ZsDeclMethod,
    ZsDeclProperty,
    ZsEnum,
    ZsFunction,
    ZsGeneric,
    ZsImplements,
    ZsIndexer,
    ZsInterface,
    ZsTypeAlias,
    ZsTypeKind,
    ZsTypeVar,
    ZsValue
} from "@lib"
import { ZsDeclConstructSignature } from "@lib/members/construct-signature"
import { ZsValueKind } from "@lib/declarations/value"
import { z } from "zod"

const fn = new ZsFunction<AnyZodTuple>({
    zsType: ZsTypeKind.ZsFunction,
    args: z.tuple([z.string()]),
    returns: z.number()
})

it("creates declarations and members without ownership metadata", () => {
    const factory = new ModuleScopedFactory()
    const contract = factory.Interface("Contract", function* () {})
    const body = ZsClassBody.create(() => [])
    const parent = ZsClass.create("Parent", body)
    const child = ZsClass.create(
        "Child",
        body.add(ZsImplements.create(parent, "extend"))
    )
    const overloads = ZsDeclCallSignatures.create([fn])
    const property = ZsDeclProperty.create("name", z.string())
    const method = ZsDeclMethod.create("run", [fn])
    const variable = ZsTypeVar.create("T")
    const alias = ZsTypeAlias.create("Text", () => z.string())
    const generic = ZsGeneric.create(alias, [variable])
    const indexer = ZsIndexer.create(z.string(), z.number())
    const constructor = ZsDeclConstructor.create(z.tuple([z.string()]))
    const construct = ZsDeclConstructSignature.create(overloads.def.overloads)
    const implemented = ZsImplements.create(contract)
    const value = ZsValue.create("count", ZsValueKind.const, z.number())

    for (const node of [
        contract,
        ZsInterface.create("Direct", body),
        parent,
        child,
        child.abstract(),
        alias,
        ZsEnum.create("Color", { Red: "red" }),
        value,
        generic,
        variable,
        variable.extends(z.string()),
        variable.default(z.literal("fallback")).const(true).variance("out"),
        property,
        property.optional().access("protected").readonly(),
        method,
        method.optional().access("private"),
        indexer,
        constructor,
        construct,
        overloads,
        implemented
    ]) {
        expect(node.def).not.toHaveProperty("owner")
        expect(node.def).not.toHaveProperty("ownerType")
    }

    expect(parent.name).toBe("Parent")
    expect(parent.def.parent).toBeNull()
    expect(child.def.parent).toBeNull()
    expect([...child.body.declarations]).toMatchObject([
        { def: { kind: "extend", implemented: parent } }
    ])
    expect(child.abstract().def.abstract).toBe(true)
    expect(contract.parse({})).toEqual({})
    expect(parent.parse({})).toEqual({})
    expect(property.def.innerType).toBeInstanceOf(z.ZodString)
    expect(method.def.overloads).toEqual([fn])
    expect(indexer.def.valueType).toBeInstanceOf(z.ZodNumber)
    expect(constructor.def.args.def.items[0]).toBeInstanceOf(z.ZodString)
    expect(construct.def.overloads).toBe(overloads.def.overloads)
    expect(implemented.def.implemented).toBe(contract)
    expect(value.annotation).toBeInstanceOf(z.ZodNumber)
    expect(generic.make(z.string()).def.generic).toBe(generic)
    expect(variable.arg.name).toBe("T")
    expect(() => ZsDeclCallSignatures.create([])).toThrow(
        "At least one overload is required."
    )
})

it("builds owner-free declarations in ordinary and generic module scopes", () => {
    const factory = new ModuleScopedFactory()
    const baseContract = factory.Interface("BaseContract", function* () {})
    const contract = factory.Interface("Contract", function* () {
        yield this.Property("name", z.string())
        yield this.Method("run", fn)
        yield this.Indexer(z.string(), z.number())
    })
    const implementation = factory.Class("Implementation", function* () {
        yield this.AutoImplements(baseContract)
        yield this.Constructor(z.tuple([]))
        yield this.Property("enabled", z.boolean())
        yield this.Method("run", [fn])
    })
    const extended = factory.Interface("Extended", function* () {
        yield this.Extends(baseContract)
    })
    const scoped = factory
        .forall("T")
        .where("T", variable => variable.const(true))
    const genericClass = scoped.Class("Box", function* (args) {
        yield this.Property("value", args.T)
    })
    const genericInterface = scoped.Interface("Container", function* (args) {
        yield this.Property("value", args.T)
    })
    const genericAlias = scoped.TypeAlias("Item", args => args.T)

    expect(factory).not.toHaveProperty("owner")
    expect(scoped).not.toHaveProperty("owner")
    for (const declaration of [
        contract,
        implementation,
        extended,
        genericClass.def.innerType,
        genericInterface.def.innerType
    ]) {
        expect(declaration.def).not.toHaveProperty("owner")
        expect(declaration.def).not.toHaveProperty("ownerType")
        for (const member of declaration.body.declarations) {
            expect(member.def).not.toHaveProperty("owner")
            expect(member.def).not.toHaveProperty("ownerType")
        }
    }
    for (const declaration of [
        genericClass,
        genericInterface,
        genericAlias,
        factory.Const("constant", z.number()),
        factory.Let("mutable", z.boolean()),
        factory.Var("variable", z.string()),
        factory.Function("callable", fn)
    ]) {
        expect(declaration.def).not.toHaveProperty("owner")
        expect(declaration.def).not.toHaveProperty("ownerType")
    }
    expect(
        [...contract.body.declarations].map(member => member.def.zsType)
    ).toEqual(["zs-property", "zs-method", "zs-indexer"])
    expect(genericClass.vars[0].name).toBe("T")
    expect(genericClass.vars[0].def.const).toBe(true)
    expect(genericInterface.def.innerType.name).toBe("Container")
    expect(genericAlias.def.innerType.actsLike.name).toBe("T")
})
