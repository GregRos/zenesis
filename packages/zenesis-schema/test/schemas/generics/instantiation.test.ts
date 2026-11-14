import {
    ZsClass,
    ZsMemberBody,
    ZsDeclProperty,
    ZsGeneric,
    ZsInstantiation,
    ZsInterface,
    ZsTypeAlias,
    ZsTypeKind,
    ZsTypeVar
} from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../d-helpers.js"

const variable = ZsTypeVar.create("T").extends(z.string())
const generic = ZsGeneric.create(
    ZsTypeAlias.create("Value", () => variable.arg),
    [variable]
)
const argument = z.literal("hello")
const instance = ZsInstantiation.create(generic, [argument])

it("creates an instantiation linked to its generic and argument schemas", () => {
    expect(instance).toBeInstanceOf(ZsInstantiation)
    expect(instance.def).toMatchObject({
        type: "custom",
        zsType: ZsTypeKind.ZsInstantiation,
        generic,
        typeArgs: [argument]
    })
    expect(instance.actsLike).toBe(generic.def.innerType)
})

it("validates using the inner schema's constraint without substituting arguments", () => {
    expect(instance.parse("hello")).toBe("hello")
    expect(instance.parse("other")).toBe("other")
    expect(instance.safeParse(1)).toMatchObject({ success: false })
})

it("preserves instantiation metadata and parsing in native Zod expressions", () => {
    const refined = instance
        .meta({ title: "Value" })
        .refine(value => value.length > 2)
    const schema = z.array(refined)
    expect(refined).toBeInstanceOf(ZsInstantiation)
    expect(refined.def).toMatchObject({ generic, typeArgs: [argument] })
    expect(schema.parse(["hello"])).toEqual(["hello"])
    expect(schema.safeParse(["x"])).toMatchObject({ success: false })
    expect(instance.parse("x")).toBe("x")
})

it.each(["class", "interface"] as const)(
    "exposes the instantiated %s body and shape",
    kind => {
        const body = ZsMemberBody.create(() => [
            ZsDeclProperty.create("value", variable.arg)
        ])
        const inner =
            kind === "class"
                ? ZsClass.create("Box", body)
                : ZsInterface.create("Box", body)
        const shaped = ZsGeneric.create(inner, [variable]).make(argument)
        expect(shaped.body).toBe(body)
        expect(shaped.shape).toBe(inner.shape)
        expect(shaped.parse({ value: "hello" })).toEqual({ value: "hello" })
        expect(shaped.safeParse({ value: 1 })).toMatchObject({ success: false })
    }
)

declare.it("infers instantiated constraints and native embedding", expect => {
    expect(zs_type_of(instance)).to_equal(type<string>)
    expect(zs_type_of(z.array(instance))).to_equal(type<string[]>)
    const body = ZsMemberBody.create(() => [
        ZsDeclProperty.create("value", variable.arg)
    ])
    const shaped = ZsGeneric.create(ZsInterface.create("Box", body), [
        variable
    ]).make(argument)
    expect(zs_type_of(shaped)).to_equal(type<{ value: string }>)
    expect(zs_type_of(shaped.body.schema)).to_equal(type<{ value: string }>)
})
