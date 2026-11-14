import { jest } from "@jest/globals"
import {
    ZsFunction,
    ZsGenericFunction,
    ZsMapped,
    ZsDeclCallSignatures,
    ZsTypeAlias,
    ZsEnum,
    ZsExternalModule,
    ZsMappedKeyRef,
    ZsTypeVar,
    ModuleScopedFactory,
    getTypeKind
} from "@lib"
import { z } from "zod"

it("parses custom schemas inside native Zod 4 containers", () => {
    const alias = ZsTypeAlias.create("Positive", () => z.number().positive())
    const schema = z.object({
        values: z.array(alias),
        optional: alias.optional()
    })

    expect(getTypeKind(alias)).toBe("zs-type-alias")
    expect(getTypeKind(z.string())).toBe("string")
    expect(schema.parse({ values: [1, 2] })).toEqual({ values: [1, 2] })
    const invalid = schema.safeParse({ values: [-1] })
    expect(invalid.success).toBe(false)
    if (!invalid.success) {
        expect(invalid.error.issues[0].path).toEqual(["values", 0])
    }
})

it("preserves custom schema cloning, metadata, and refinements", () => {
    const alias = ZsTypeAlias.create("Text", () => z.string())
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
    expect(getTypeKind(described)).toBe("zs-type-alias")
    expect(getTypeKind(refined)).toBe("zs-type-alias")
    for (const schema of [described, refined, annotated, cloned]) {
        expect(schema).not.toBe(alias)
        expect(schema.def.id).toBe(alias.def.id)
    }
})

it("allocates distinct identities for new declarations across factories", () => {
    const factory = new ModuleScopedFactory()
    const parent = factory.Class("Parent", function* () {})
    const declarations = [
        parent,
        factory.Class("Child", function* () {}),
        factory.Interface("Interface", function* () {}),
        ZsTypeAlias.create("Text", () => z.string()),
        ZsTypeAlias.create("Text", () => z.string()),
        ZsEnum.create("Color", { Red: "red" }),
        factory.Const("value", z.string()),
        factory.forall("T").TypeAlias("Generic", args => args.T),
        ZsExternalModule.create("external").import("Entity"),
        ZsTypeVar.create("T").arg,
        ZsMappedKeyRef.create("K", z.literal("key"))
    ]

    expect(new Set(declarations.map(node => node.def.id)).size).toBe(
        declarations.length
    )
    expect(parent.abstract().def.id).toBe(parent.def.id)
})

it("supports asynchronous delegate validation", async () => {
    const alias = ZsTypeAlias.create("Even", () =>
        z.number().refine(async value => value % 2 === 0)
    )
    await expect(z.array(alias).parseAsync([2, 4])).resolves.toEqual([2, 4])
    await expect(alias.parseAsync(3)).rejects.toBeInstanceOf(z.ZodError)
    expect(() => alias.parse(2)).toThrow()
})

it("forwards optional and default metadata to native objects", () => {
    const optional = ZsTypeAlias.create("MaybeText", () =>
        z.string().optional()
    )
    const defaulted = ZsTypeAlias.create("DefaultText", () =>
        z.string().default("text")
    )
    const object = z.object({ optional, defaulted })

    expect(object.parse({})).toEqual({ defaulted: "text" })
    expect(object.parse({ optional: "value" })).toEqual({
        optional: "value",
        defaulted: "text"
    })
})

it("preserves recursive alias definitions", () => {
    type Tree = { name: string; children: Tree[] }
    const tree: ZsTypeAlias<"Tree", z.ZodType<Tree>> = ZsTypeAlias.create(
        "Tree",
        () => z.object({ name: z.string(), children: z.array(tree) })
    )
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
    const alias = ZsTypeAlias.create("Text", () => z.string())
    const fn = ZsFunction.create(z.string()).returns(z.number())

    expect(alias).toBeInstanceOf(z.ZodType)
    expect(alias).toBeInstanceOf(ZsTypeAlias)
    expect(alias).not.toBeInstanceOf(ZsFunction)
    expect(fn).toBeInstanceOf(ZsFunction)
    expect(fn).not.toBeInstanceOf(ZsGenericFunction)
    expect(fn).not.toBeInstanceOf(ZsDeclCallSignatures)
    expect(z.string()).not.toBeInstanceOf(ZsDeclCallSignatures)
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
