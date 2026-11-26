import { REGISTER, ZsTypeAlias } from "@lib"
import { z } from "zod"

// ZsMonoType delegates validation and Zod metadata to another schema. A type alias is the
// simplest concrete subclass, so it serves as the vehicle for these tests.
const owner = { [REGISTER]: () => "0" }

function aliasOf<Schema extends z.ZodType>(name: string, schema: Schema) {
    return ZsTypeAlias.create(() => schema).Declare(name, owner)
}

it("is a native Zod schema", () => {
    expect(aliasOf("Text", z.string())).toBeInstanceOf(z.ZodType)
})

it("parses inside native Zod 4 containers and reports nested issue paths", () => {
    const alias = aliasOf("Positive", z.number().positive())
    const schema = z.object({
        values: z.array(alias),
        optional: alias.optional()
    })
    expect(schema.parse({ values: [1, 2] })).toEqual({ values: [1, 2] })
    const invalid = schema.safeParse({ values: [-1] })
    expect(invalid.success).toBe(false)
    expect(invalid.error?.issues[0].path).toEqual(["values", 0])
})

it("keeps its class and ID through cloning, metadata, and refinements", () => {
    const alias = aliasOf("Text", z.string())
    const described = alias.describe("A text value")
    const refined = alias.refine(value => value.length > 2, "Too short")
    const annotated = alias.meta({ title: "Text" })
    const cloned = alias.clone({ ...alias.def })

    expect(described).toBeInstanceOf(ZsTypeAlias)
    expect(described.description).toBe("A text value")
    expect(described.parse("ok")).toBe("ok")
    expect(refined.parse("long")).toBe("long")
    expect(refined.safeParse("x")).toMatchObject({ success: false })
    expect(refined.clone().safeParse("x")).toMatchObject({ success: false })
    expect(alias.parse("x")).toBe("x")
    for (const schema of [described, refined, annotated, cloned]) {
        expect(schema).not.toBe(alias)
        expect(schema.id).toBe(alias.id)
    }
})

it("supports asynchronous delegate validation", async () => {
    const alias = aliasOf(
        "Even",
        z.number().refine(async value => value % 2 === 0)
    )
    await expect(z.array(alias).parseAsync([2, 4])).resolves.toEqual([2, 4])
    await expect(alias.parseAsync(3)).rejects.toBeInstanceOf(z.ZodError)
    expect(() => alias.parse(2)).toThrow()
})

it("forwards optional and default metadata to native objects", () => {
    const optional = aliasOf("MaybeText", z.string().optional())
    const defaulted = aliasOf("DefaultText", z.string().default("text"))
    const object = z.object({ optional, defaulted })

    expect(object.parse({})).toEqual({ defaulted: "text" })
    expect(object.parse({ optional: "value" })).toEqual({
        optional: "value",
        defaulted: "text"
    })
})

it("applies refinements to values transformed by the delegate", () => {
    const delegate = z
        .string()
        .trim()
        .transform(value => value.length)
    const alias = aliasOf("Length", delegate)
    const refined = alias.refine(value => value > 2, "Too short")

    expect(alias.parse("  word  ")).toBe(4)
    expect(refined.clone().parse("  word  ")).toBe(4)
    expect(refined.safeParse(" x ")).toMatchObject({ success: false })
    expect(alias.parse(" x ")).toBe(1)
    const input = { length: 1 }
    const native = z.object({ length: delegate }).safeParse(input)
    const custom = z.object({ length: alias }).safeParse(input)
    expect(native.success).toBe(false)
    expect(custom.success).toBe(false)
    expect(custom.error?.issues).toEqual(native.error?.issues)
})

it("forwards literal discriminator values to native unions", () => {
    const kind = aliasOf("Kind", z.literal("text"))
    const schema = z.discriminatedUnion("kind", [
        z.object({ kind, value: z.string() }),
        z.object({ kind: z.literal("number"), value: z.number() })
    ])

    expect(schema.parse({ kind: "text", value: "value" })).toEqual({ kind: "text", value: "value" })
    expect(schema.parse({ kind: "number", value: 42 })).toEqual({ kind: "number", value: 42 })
    expect(schema.safeParse({ kind: "text", value: 42 })).toMatchObject({ success: false })
    expect(schema.safeParse({ kind: "other", value: 42 })).toMatchObject({ success: false })
})
