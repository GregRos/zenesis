import { jest } from "@jest/globals"
import {
    DeclarationFactory,
    REGISTER,
    ZsFunction,
    ZsGenericFunction,
    ZsMapped,
    ZsCall,
    ZsTypeAlias,
    ZsEnum,
    ZsExternalImport,
    ZsMappedKeyRef,
    ZsTypeVar,
    getZsType,
    ZsExternalModule
} from "@lib"
import { z } from "zod"

function owner() {
    let counter = 0
    return { [REGISTER]: jest.fn(() => `${counter++}`) }
}

it("parses custom schemas inside native Zod 4 containers", () => {
    const alias = ZsTypeAlias.create(() => z.number().positive()).Declare("Positive", owner())
    const schema = z.object({
        values: z.array(alias),
        optional: alias.optional()
    })

    expect(getZsType(alias)).toBe("zs_type_alias")
    expect(getZsType(z.string())).toBe("string")
    expect(schema.parse({ values: [1, 2] })).toEqual({ values: [1, 2] })
    const invalid = schema.safeParse({ values: [-1] })
    expect(invalid.success).toBe(false)
    if (!invalid.success) {
        expect(invalid.error.issues[0].path).toEqual(["values", 0])
    }
})

it("preserves custom schema cloning, metadata, and refinements", () => {
    const alias = ZsTypeAlias.create(() => z.string()).Declare("Text", owner())
    const described = alias.describe("A text value")
    const refined = alias.refine(value => value.length > 2, "Too short")
    const annotated = alias.meta({ title: "Text" })
    const cloned = alias.clone({ ...alias.def })

    expect(described).toBeInstanceOf(ZsTypeAlias)
    expect(described.description).toBe("A text value")
    expect(described.parse("ok")).toBe("ok")
    expect(refined.parse("long")).toBe("long")
    expect(refined.safeParse("x").success).toBe(false)
    expect(alias.parse("x")).toBe("x")
    expect(refined.clone().safeParse("x").success).toBe(false)
    expect(getZsType(described)).toBe("zs_type_alias")
    expect(getZsType(refined)).toBe("zs_type_alias")
    for (const schema of [described, refined, annotated, cloned]) {
        expect(schema).not.toBe(alias)
        expect(schema.def.id).toBe(alias.def.id)
    }
})

it("allocates distinct identities for new declarations across factories", () => {
    const scope = owner()
    const factory = new DeclarationFactory(scope)
    const declarations = [
        factory.class(function* () {}).Declare("Parent"),
        factory.class(function* () {}).Declare("Child"),
        factory.interface(function* () {}).Declare("Interface"),
        ZsTypeAlias.create(() => z.string()).Declare("Text", scope),
        ZsTypeAlias.create(() => z.string()).Declare("Text", scope),
        ZsEnum.create({ Red: "red" }).Declare("Color", scope),
        factory.const(z.string()).Declare("value"),
        factory
            .forall("T")
            .typeAlias((_, { T }) => T)
            .Declare("Generic"),
        ZsExternalImport.create("Entity", ZsExternalModule.create("X")),
        ZsTypeVar.create("T").arg,
        ZsMappedKeyRef.create("K", z.literal("key"))
    ]

    expect(new Set(declarations.map(node => node.def.id)).size).toBe(declarations.length)
})

it("supports asynchronous delegate validation", async () => {
    const alias = ZsTypeAlias.create(() =>
        z.number().refine(async value => value % 2 === 0)
    ).Declare("Even", owner())
    await expect(z.array(alias).parseAsync([2, 4])).resolves.toEqual([2, 4])
    await expect(alias.parseAsync(3)).rejects.toBeInstanceOf(z.ZodError)
    expect(() => alias.parse(2)).toThrow()
})

it("forwards optional and default metadata to native objects", () => {
    const optional = ZsTypeAlias.create(() => z.string().optional()).Declare("MaybeText", owner())
    const defaulted = ZsTypeAlias.create(() => z.string().default("text")).Declare(
        "DefaultText",
        owner()
    )
    const object = z.object({ optional, defaulted })

    expect(object.parse({})).toEqual({ defaulted: "text" })
    expect(object.parse({ optional: "value" })).toEqual({
        optional: "value",
        defaulted: "text"
    })
})

it("applies custom refinements to values transformed by the delegate", () => {
    const delegate = z
        .string()
        .trim()
        .transform(value => value.length)
    const alias = ZsTypeAlias.create(() => delegate).Declare("Length", owner())
    const refined = alias.refine(value => value > 2, "Too short")

    expect(alias.parse("  word  ")).toBe(4)
    expect(refined.clone().parse("  word  ")).toBe(4)
    expect(refined.safeParse(" x ").success).toBe(false)
    expect(alias.parse(" x ")).toBe(1)
    const input = { length: 1 }
    const native = z.object({ length: delegate }).safeParse(input)
    const custom = z.object({ length: alias }).safeParse(input)
    expect(native.success).toBe(false)
    expect(custom.success).toBe(false)
    if (!native.success && !custom.success) {
        expect(custom.error.issues).toEqual(native.error.issues)
    }
})

it("forwards literal discriminator values from a custom schema to native unions", () => {
    const kind = ZsTypeAlias.create(() => z.literal("text")).Declare("Kind", owner())
    const schema = z.discriminatedUnion("kind", [
        z.object({ kind, value: z.string() }),
        z.object({ kind: z.literal("number"), value: z.number() })
    ])

    expect(schema.parse({ kind: "text", value: "value" })).toEqual({
        kind: "text",
        value: "value"
    })
    expect(schema.parse({ kind: "number", value: 42 })).toEqual({
        kind: "number",
        value: 42
    })
    expect(schema.safeParse({ kind: "text", value: 42 }).success).toBe(false)
    expect(schema.safeParse({ kind: "other", value: 42 }).success).toBe(false)
})

it("preserves recursive alias definitions", () => {
    type Tree = { name: string; children: Tree[] }
    const tree: ZsTypeAlias<"Tree", z.ZodType<Tree>> = ZsTypeAlias.create(() =>
        z.object({ name: z.string(), children: z.array(tree) })
    ).Declare("Tree", owner())
    const value = { name: "root", children: [{ name: "leaf", children: [] }] }
    expect(tree.parse(value)).toEqual(value)
    expect(tree.safeParse({ name: "root", children: [1] }).success).toBe(false)
})

it("uses native Zod 4 function input/output validation", () => {
    const created = ZsFunction.create(z.string())
    const completed = created.returns(z.number())
    const parsed = completed.parse((text: string) => text.length)

    expect(parsed("hello")).toBe(5)
    expect(() => Reflect.apply(parsed, undefined, [1])).toThrow()
    const badReturn = completed.parse(() => "not a number")
    expect(() => badReturn("hello")).toThrow()
})

it("distinguishes custom schema classes from native schemas and each other", () => {
    const alias = ZsTypeAlias.create(() => z.string()).Declare("Text", owner())
    const fn = ZsFunction.create(z.string()).returns(z.number())

    expect(alias).toBeInstanceOf(z.ZodType)
    expect(alias).toBeInstanceOf(ZsTypeAlias)
    expect(alias).not.toBeInstanceOf(ZsFunction)
    expect(fn).toBeInstanceOf(ZsFunction)
    expect(fn).not.toBeInstanceOf(ZsGenericFunction)
    expect(fn).not.toBeInstanceOf(ZsCall)
    expect(z.string()).not.toBeInstanceOf(ZsCall)
    expect(z.string()).not.toBeInstanceOf(ZsTypeAlias)
})

it("enforces exhaustive enum-keyed records and decodes mapped values", () => {
    const mapped = ZsMapped.create("K")
        .in(z.enum(["a", "b"]))
        .to(() => z.number())
    expect(mapped.parse({ a: 1, b: 2 })).toEqual({ a: 1, b: 2 })
    expect(mapped.safeParse({ a: 1 }).success).toBe(false)
    expect(mapped.safeParse({ a: 1, b: "bad" }).success).toBe(false)
})

it("evaluates mapped key remapping once", () => {
    const mapped = ZsMapped.create("K")
        .in(z.enum(["a", "b"]))
        .to(() => z.number())
    const remap = jest.fn(() => z.literal("result"))
    const changed = mapped.as(remap)

    expect(remap).toHaveBeenCalledTimes(1)
    expect(changed.parse({ result: 1 })).toEqual({ result: 1 })
})
