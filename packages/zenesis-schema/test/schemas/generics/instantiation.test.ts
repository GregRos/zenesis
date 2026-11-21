import { jest } from "@jest/globals"
import { DeclarationFactory, REGISTER, ZsTypeKind, _ZsInstantiation } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../d-helpers.js"

function owner() {
    return { [REGISTER]: jest.fn(() => "0") }
}

const factory = new DeclarationFactory(owner())
    .forall("T")
    .where("T", variable => variable.extends(z.string()))
const generic = factory.typeAlias((_, { T }) => T).Declare("Value")
const argument = z.literal("hello")
const instance = generic.make(argument)

it("creates an instantiation linked to its generic and argument schemas", () => {
    expect(instance).toBeInstanceOf(_ZsInstantiation)
    expect(instance.def).toMatchObject({
        type: "custom",
        zsType: ZsTypeKind.ZsInstantiation,
        generic,
        args: [argument]
    })
    expect(instance.actsLike).toBe(generic.instanceSchema)
})

it("validates using the inner schema's constraint without substituting arguments", () => {
    expect(instance.parse("hello")).toBe("hello")
    expect(instance.parse("other")).toBe("other")
    expect(instance.safeParse(1)).toMatchObject({ success: false })
})

it("preserves instantiation metadata and parsing in native Zod expressions", () => {
    const refined = instance.meta({ title: "Value" }).refine(value => value.length > 2)
    const schema = z.array(refined)
    expect(refined).toBeInstanceOf(_ZsInstantiation)
    expect(refined.def).toMatchObject({ generic, args: [argument] })
    expect(schema.parse(["hello"])).toEqual(["hello"])
    expect(schema.safeParse(["x"])).toMatchObject({ success: false })
    expect(instance.parse("x")).toBe("x")
})

it.each(["class", "interface"] as const)("exposes the instantiated %s instance schema", kind => {
    const shapedGeneric =
        kind === "class"
            ? factory
                  .class(function* ({ T }) {
                      yield this.property(T).Declare("value")
                  })
                  .Declare("Box")
            : factory
                  .interface(function* ({ T }) {
                      yield this.property(T).Declare("value")
                  })
                  .Declare("Box")
    const shaped = shapedGeneric.make(argument)
    expect(shaped.actsLike).toBe(shapedGeneric.instanceSchema)
    expect(shapedGeneric.instanceSchema).toBe(shapedGeneric.body.schema)
    expect(shaped.parse({ value: "hello" })).toEqual({ value: "hello" })
    expect(shaped.safeParse({ value: 1 })).toMatchObject({ success: false })
})

declare.it("infers instantiated constraints and native embedding", expect => {
    expect(zs_type_of(instance)).to_equal(type<string>)
    expect(zs_type_of(z.array(instance))).to_equal(type<string[]>)
    const shapedGeneric = factory
        .interface(function* ({ T }) {
            yield this.property(T).Declare("value")
        })
        .Declare("Box")
    const shaped = shapedGeneric.make(argument)
    expect(zs_type_of(shaped)).to_equal(type<{ value: string }>)
    expect(zs_type_of(shapedGeneric.body.schema)).to_equal(type<{ value: string }>)
})