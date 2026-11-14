import {
    ZsDeclKind,
    ZsGeneric,
    ZsInstantiation,
    ZsTypeAlias,
    ZsTypeKind,
    ZsTypeVar
} from "@lib"
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../d-helpers.js"

const variable = ZsTypeVar.create("T").extends(z.string())
const inner = ZsTypeAlias.create("Box", () => z.object({ value: variable.arg }))
const generic = ZsGeneric.create(inner, [variable])

it("creates a generic declaration from its inner type and variables", () => {
    expect(generic).toBeInstanceOf(ZsGeneric)
    expect(generic).toMatchObject({
        name: "Box",
        vars: [variable],
        def: {
            zsType: ZsDeclKind.Generic,
            innerType: inner,
            vars: [variable]
        }
    })
})

it("makes instantiation schemas with each supplied argument", () => {
    for (const argument of [z.string(), z.literal("hello")]) {
        const instance = generic.make(argument)
        expect(instance).toBeInstanceOf(ZsInstantiation)
        expect(instance.def).toMatchObject({
            type: "custom",
            zsType: ZsTypeKind.ZsInstantiation,
            generic,
            typeArgs: [argument]
        })
        expect(instance.actsLike).toBe(inner)
    }
})

it("retains the order of multiple generic arguments", () => {
    const count = ZsTypeVar.create("U").extends(z.number())
    const pair = ZsGeneric.create(
        ZsTypeAlias.create("Pair", () => z.tuple([variable.arg, count.arg])),
        [variable, count]
    )
    const text = z.literal("hello")
    const number = z.literal(1)
    const instance = pair.make(text, number)
    expect(instance.def.typeArgs).toEqual([text, number])
    expect(instance.parse(["hello", 1])).toEqual(["hello", 1])
})

declare.it(
    "infers instantiations and rejects incompatible argument schemas",
    expect => {
        const instance = generic.make(z.literal("hello"))
        expect(zs_type_of(instance)).to_equal(type<{ value: string }>)
        expect(type_of(instance.def.typeArgs)).to_equal(
            type<[z.ZodLiteral<"hello">]>
        )
        const count = ZsTypeVar.create("U").extends(z.number())
        const pair = ZsGeneric.create(
            ZsTypeAlias.create("Pair", () =>
                z.tuple([variable.arg, count.arg])
            ),
            [variable, count]
        )
        expect(zs_type_of(pair.make(z.string(), z.number()))).to_equal(
            type<[string, number]>
        )
        // @ts-expect-error A number schema does not satisfy the string constraint.
        generic.make(z.number())
        // @ts-expect-error An argument is required for every declared variable.
        generic.make()
        // @ts-expect-error Excess generic arguments are rejected.
        generic.make(z.string(), z.string())
        // @ts-expect-error Constraints are checked for each positional argument.
        pair.make(z.string(), z.string())
    }
)
