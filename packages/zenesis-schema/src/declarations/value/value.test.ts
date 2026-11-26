import { jest } from "@jest/globals"
import { ZsDeclKind, ZsValue, REGISTER, type ZsValueKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../_testing/dit-helpers.js"

const owner = { [REGISTER]: jest.fn(() => "0") }
const annotation = z.object({
    name: z.string(),
    count: z.number().optional()
})
const styles: ZsValueKind[] = ["const", "let", "var", "function"]

it.each(styles)("creates a %s value with its annotation", style => {
    const value = ZsValue.create(annotation, owner).style(style).Declare("settings")
    expect(value).toBeInstanceOf(ZsValue)
    expect(value).toMatchObject({
        name: "settings",
        annotation,
        style
    })
    expect(value.def).toMatchObject({
        zsType: ZsDeclKind.Value,
        name: "settings",
        style,
        annotation
    })
})

declare.it("preserves the value annotation's decoded type", expect => {
    const value = ZsValue.create(annotation, owner).Declare("settings")
    expect(zs_type_of(value.annotation)).to_equal(type<{ name: string; count?: number }>)
})
