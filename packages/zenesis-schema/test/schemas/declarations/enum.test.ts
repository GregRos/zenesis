import { ZsEnum, ZsTypeKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../d-helpers.js"

const definition = { Red: "red", Blue: "blue" } as const
const colors = ZsEnum.create("Color", definition)
const directions = ZsEnum.create("Direction", { Up: 0, Down: 1 } as const)

it("creates a named enum from its values", () => {
    expect(colors).toBeInstanceOf(ZsEnum)
    expect(colors).toMatchObject({
        name: "Color",
        def: {
            type: "custom",
            zsType: ZsTypeKind.ZsEnum,
            name: "Color",
            definition
        }
    })
})

it("validates string enum values rather than member names", () => {
    expect(colors.parse("red")).toBe("red")
    expect(colors.parse("blue")).toBe("blue")
    expect(colors.safeParse("Red")).toMatchObject({ success: false })
})

it("validates numeric enums", () => {
    expect(directions.parse(0)).toBe(0)
    expect(directions.parse(1)).toBe(1)
    expect(directions.safeParse(2)).toMatchObject({ success: false })
})

declare.it("infers string and numeric enum outputs", expect => {
    expect(zs_type_of(colors)).to_equal(type<"red" | "blue">)
    expect(zs_type_of(directions)).to_equal(type<0 | 1>)
    expect(zs_type_of(z.array(colors))).to_equal(type<("red" | "blue")[]>)
})
