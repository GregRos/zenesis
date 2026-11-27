import { ZsThis, ZsTypeKind } from "@lib"
import { declare, type } from "declare-it"
import { zs_type_of } from "@testing"

const self = ZsThis.create()

it("creates an unrestricted this expression", () => {
    expect(self).toBeInstanceOf(ZsThis)
    expect(self.def.zsType).toBe(ZsTypeKind.ZsThis)
})

it.each([{}, "text", null])("parses the runtime this value %p", value => {
    expect(self.parse(value)).toEqual(value)
})

declare.it("infers the unrestricted this type", expect => {
    expect(zs_type_of(self)).to_equal(type<any>)
})
