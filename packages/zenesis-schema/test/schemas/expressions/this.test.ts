import { ZsThis, ZsTypeKind } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../d-helpers.js"

const self = ZsThis.create()

it("creates an unrestricted this expression", () => {
    expect(self).toBeInstanceOf(ZsThis)
    expect(self).toMatchObject({
        def: { type: "custom", zsType: ZsTypeKind.ZsThis },
        actsLike: expect.any(z.ZodAny)
    })
})

it.each([{}, "text", null])("parses the runtime this value %p", value => {
    expect(self.parse(value)).toEqual(value)
})

it("works inside native Zod arrays", () => {
    expect(z.array(self).parse([{}, 1, null])).toEqual([{}, 1, null])
})

declare.it("infers the unrestricted this type and native embedding", expect => {
    expect(zs_type_of(self)).to_equal(type<any>)
    expect(zs_type_of(z.array(self))).to_equal(type<any[]>)
})
