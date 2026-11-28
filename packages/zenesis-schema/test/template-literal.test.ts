import { jest } from "@jest/globals"
import {
    REGISTER,
    ZsClass,
    ZsFunction,
    ZsInterface,
    ZsLookup,
    ZsProperty,
    ZsTypeAlias,
    getZsType,
    type ZodTypeNodeTable,
    ZodTypeKind
} from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "./d-helpers.js"

type Flat<T> = { [K in keyof T]: T[K] }

const owner = { [REGISTER]: jest.fn(() => "0") }

const id = z.templateLiteral(["user_", z.number()])
const greeting = z.templateLiteral(["hello, ", z.enum(["world", "there"]), "!"])
const version = z.templateLiteral([z.number(), ".", z.number(), z.literal("-beta").optional()])
const nested = z.templateLiteral(["[", id, "]"])

it("identifies template literals by their native kind", () => {
    expect(getZsType(id)).toBe(ZodTypeKind.ZodTemplateLiteral)
    expect(id.def.parts).toEqual(["user_", expect.any(z.ZodNumber)])
})

it("validates template literals standalone and nested", () => {
    expect(id.parse("user_42")).toBe("user_42")
    expect(id.safeParse("user_x").success).toBe(false)
    expect(greeting.parse("hello, world!")).toBe("hello, world!")
    expect(greeting.safeParse("hello, you!").success).toBe(false)
    expect(version.parse("1.2")).toBe("1.2")
    expect(version.parse("1.2-beta")).toBe("1.2-beta")
    expect(nested.parse("[user_1]")).toBe("[user_1]")
    expect(nested.safeParse("user_1").success).toBe(false)
})

it("validates template literals inside Zenesis declarations", () => {
    const alias = ZsTypeAlias.create(() => id).Declare("UserId", owner)
    const iface = ZsInterface.create(function* () {
        yield this.property(alias).Declare("id")
        yield this.property(greeting.optional()).Declare("greeting")
    }, owner).Declare("User")
    const fn = ZsFunction.create(id).returns(greeting)

    expect(alias.parse("user_7")).toBe("user_7")
    expect(alias.safeParse("admin_7").success).toBe(false)
    expect(iface.parse({ id: "user_7" })).toEqual({ id: "user_7" })
    expect(iface.safeParse({ id: "user_7", greeting: "bye" }).success).toBe(false)
    expect(z.array(alias).parse(["user_1", "user_2"])).toEqual(["user_1", "user_2"])
    expect(fn.parse(() => "hello, world!")("user_1")).toBe("hello, world!")
    expect(() => fn.parse(() => "nope")("user_1")).toThrow()
})

declare.it("infers template literal output types", expect => {
    expect(zs_type_of(id)).to_equal(type<`user_${number}`>)
    expect(zs_type_of(greeting)).to_equal(type<"hello, world!" | "hello, there!">)
    expect(zs_type_of(version)).to_equal(type<`${number}.${number}` | `${number}.${number}-beta`>)
    expect(zs_type_of(nested)).to_equal(type<`[user_${number}]`>)
    expect(type<ZodTypeNodeTable[ZodTypeKind.ZodTemplateLiteral]>).to_equal(
        type<z.ZodTemplateLiteral>
    )
})

declare.it("infers template literals inside native containers", expect => {
    expect(zs_type_of(z.array(id))).to_equal(type<`user_${number}`[]>)
    expect(zs_type_of(z.object({ id, label: greeting.optional() }))).to_equal(
        type<{ id: `user_${number}`; label?: "hello, world!" | "hello, there!" | undefined }>
    )
    expect(zs_type_of(z.union([id, z.literal("anonymous")]))).to_equal(
        type<`user_${number}` | "anonymous">
    )
    expect(zs_type_of(z.tuple([id, nested]))).to_equal(
        type<[`user_${number}`, `[user_${number}]`]>
    )
    expect(zs_type_of(z.record(id, z.boolean()))).to_equal(
        type<Record<`user_${number}`, boolean>>
    )
    expect(zs_type_of(id.nullable())).to_equal(type<`user_${number}` | null>)
})

declare.it("infers template literals inside Zenesis constructs", expect => {
    const alias = ZsTypeAlias.create(() => id).Declare("UserId", owner)
    expect(zs_type_of(alias)).to_equal(type<`user_${number}`>)
    expect(zs_type_of(z.object({ ids: z.array(alias) }))).to_equal(
        type<{ ids: `user_${number}`[] }>
    )

    const fn = ZsFunction.create(alias, greeting.optional()).returns(nested)
    expect(zs_type_of(fn)).to_equal(
        type<
            (
                id: `user_${number}`,
                greeting?: "hello, world!" | "hello, there!"
            ) => `[user_${number}]`
        >
    )

    const iface = ZsInterface.create(function* () {
        yield this.property(alias).Declare("id")
        yield this.property(greeting).optional().Declare("greeting")
        yield this.property(fn).Declare("format")
    }, owner).Declare("User")
    type User = {
        id: `user_${number}`
        greeting?: "hello, world!" | "hello, there!"
        format: (
            id: `user_${number}`,
            greeting?: "hello, world!" | "hello, there!"
        ) => `[user_${number}]`
    }
    expect(type<Flat<z.output<typeof iface>>>).to_equal(type<User>)

    const cls = ZsClass.create(function* () {
        yield ZsProperty.create(nested).Declare("ref")
    }, owner).Declare("Ref")
    expect(type<Flat<z.output<typeof cls>>>).to_equal(type<{ ref: `[user_${number}]` }>)

    const lookup = ZsLookup.create(z.object({ id, greeting }), z.literal("id"))
    expect(zs_type_of(lookup)).to_equal(type<`user_${number}`>)
})
