import { jest } from "@jest/globals"
import { ZsDeclKind, ZsValue, type ZsValueKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of, owner } from "@testing"

const scope = owner()
const annotation = z.object({
    name: z.string(),
    count: z.number().optional()
})
const styles: ZsValueKind[] = ["const", "let", "var", "function"]

it.each(styles)("creates a %s value with its annotation", style => {
    const value = ZsValue.create(annotation, scope).style(style).Declare("settings")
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
    const value = ZsValue.create(annotation, scope).Declare("settings")
    expect(zs_type_of(value.annotation)).to_equal(type<{ name: string; count?: number }>)
})
