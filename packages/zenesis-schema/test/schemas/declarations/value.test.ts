import { ZsDeclKind, ZsValue } from "@lib"
import { ZsValueKind } from "@lib/declarations/value"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../d-helpers.js"

const annotation = z.object({
    name: z.string(),
    count: z.number().optional()
})

it.each(Object.values(ZsValueKind))(
    "creates a %s value with its annotation",
    style => {
        const value = ZsValue.create("settings", style, annotation)
        expect(value).toBeInstanceOf(ZsValue)
        expect(value).toMatchObject({
            name: "settings",
            annotation,
            def: {
                zsType: ZsDeclKind.Value,
                name: "settings",
                style,
                annotation
            }
        })
    }
)

declare.it("preserves the value annotation's decoded type", expect => {
    const value = ZsValue.create("settings", ZsValueKind.const, annotation)
    expect(zs_type_of(value.annotation)).to_equal(
        type<{ name: string; count?: number }>
    )
})
