import { ZsDeclKind, ZsTypeAlias, getZsType } from "@lib"
import { z } from "zod"
import { owner, zs_type_of } from "@testing"
import { declare, type, type_of } from "declare-it"

// ZsMonoType delegates validation and Zod metadata to another schema. A type alias is the
// simplest concrete subclass, so it serves as the vehicle for these tests.
const scope = owner()

function aliasOf<Schema extends z.ZodType>(name: string, schema: Schema) {
    return ZsTypeAlias.create(() => schema).Declare(name, scope)
}

describe("identity", () => {
    it("is a native Zod schema", () => {
        expect(aliasOf("Text", z.string())).toBeInstanceOf(z.ZodType)
    })

    it("is a custom Zod type whose definition carries its zsType", () => {
        const alias = aliasOf("Text", z.string())
        expect(alias.type).toBe("custom")
        expect(alias._zod.def).toBe(alias.def)
        expect(getZsType(alias)).toBe(ZsDeclKind.TypeAlias)
    })

    it("keeps its class, ID, and zsType when cloned", () => {
        const alias = aliasOf("Text", z.string())
        const cloned = alias.clone({ ...alias.def })
        expect(cloned).not.toBe(alias)
        expect(cloned).toBeInstanceOf(ZsTypeAlias)
        expect(cloned.id).toBe(alias.id)
        expect(cloned.type).toBe("custom")
        expect(getZsType(cloned)).toBe(ZsDeclKind.TypeAlias)
    })
})

describe("delegated validation", () => {
    it("parses with the delegate", () => {
        const alias = aliasOf(
            "Length",
            z.string().transform(value => value.length)
        )
        expect(alias.parse("word")).toBe(4)
        expect(alias.safeParse(1)).toMatchObject({ success: false })
    })

    it("supports asynchronous delegates", async () => {
        const alias = aliasOf(
            "Even",
            z.number().refine(async value => value % 2 === 0)
        )
        await expect(alias.parseAsync(2)).resolves.toBe(2)
        await expect(alias.parseAsync(3)).rejects.toBeInstanceOf(z.ZodError)
        expect(() => alias.parse(2)).toThrow()
    })

    it("reports nested issue paths inside native Zod objects", () => {
        const alias = aliasOf("Positive", z.number().positive())
        const invalid = z.object({ values: z.array(alias) }).safeParse({ values: [1, -1] })
        expect(invalid.error?.issues[0].path).toEqual(["values", 1])
    })

    it("reports the same issues as its delegate inside native Zod objects", () => {
        const delegate = z.string().transform(value => value.length)
        const input = { length: 1 }
        const native = z.object({ length: delegate }).safeParse(input)
        const custom = z.object({ length: aliasOf("Length", delegate) }).safeParse(input)
        expect(custom.error?.issues).toEqual(native.error?.issues)
    })

    it("forwards optionality to native Zod objects", () => {
        const object = z.object({ optional: aliasOf("MaybeText", z.string().optional()) })
        expect(object.parse({})).toEqual({})
        expect(object.parse({ optional: "value" })).toEqual({ optional: "value" })
    })

    it("forwards defaults to native Zod objects", () => {
        const object = z.object({ defaulted: aliasOf("DefaultText", z.string().default("text")) })
        expect(object.parse({})).toEqual({ defaulted: "text" })
    })

    it("forwards literal discriminator values to native unions", () => {
        const kind = aliasOf("Kind", z.literal("text"))
        const schema = z.discriminatedUnion("kind", [
            z.object({ kind, value: z.string() }),
            z.object({ kind: z.literal("number"), value: z.number() })
        ])
        expect(schema.parse({ kind: "text", value: "value" })).toEqual({
            kind: "text",
            value: "value"
        })
        expect(schema.safeParse({ kind: "text", value: 42 })).toMatchObject({ success: false })
    })
})

describe("Zod modifiers", () => {
    it("sets a description with describe", () => {
        const described = aliasOf("Text", z.string()).describe("A text value")
        expect(described.description).toBe("A text value")
        expect(described.parse("ok")).toBe("ok")
    })

    it("attaches metadata with meta", () => {
        const annotated = aliasOf("Text", z.string()).meta({ title: "Text" })
        expect(annotated.meta()).toMatchObject({ title: "Text" })
        expect(annotated.parse("ok")).toBe("ok")
    })

    it("validates refinements added with refine", () => {
        const refined = aliasOf("Text", z.string()).refine(value => value.length > 2, "Too short")
        expect(refined.parse("long")).toBe("long")
        const invalid = refined.safeParse("ab")
        expect(invalid.success).toBe(false)
        expect(invalid.error?.issues[0].message).toBe("Too short")
    })

    it("applies refinements to the delegate's transformed output", () => {
        const alias = aliasOf(
            "Length",
            z.string().transform(value => value.length)
        )
        const refined = alias.refine(value => value > 2, "Too short")
        expect(refined.parse("word")).toBe(4)
        expect(refined.safeParse("x")).toMatchObject({ success: false })
    })

    it("keeps refinements when cloned", () => {
        const refined = aliasOf("Text", z.string()).refine(value => value.length > 2)
        expect(refined.clone().safeParse("ab")).toMatchObject({ success: false })
    })
})

const alias = aliasOf("Text", z.string())

declare.it("is a custom Zod type", expect => {
    expect(type_of(alias.type)).to_equal(type<"custom">)
    expect(type_of(alias.def.type)).to_equal(type<"custom">)
    expect(type<typeof alias.def extends z.core.$ZodTypeDef ? true : false>).to_equal(type<true>)
})

declare.it("infers its delegate's output", expect => {
    expect(zs_type_of(alias)).to_equal(type<string>)
})

declare.it("infers its output inside native Zod objects", expect => {
    expect(zs_type_of(z.object({ text: alias.optional() }))).to_equal(
        type<{ text?: string | undefined }>
    )
})
