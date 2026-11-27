import { getZsType, ZsDeclKind, ZsTypeAlias, $ZsTypeOf } from "@lib"
import { z } from "zod"
import { declare, type, type_of } from "declare-it"
import { owner } from "@testing"

it("reads native Zod types and plain definitions", () => {
    expect(getZsType(z.string())).toBe("string")
    expect(getZsType({ def: { zsType: "zs_lookup" } })).toBe("zs_lookup")
})

const scope = owner()

declare.it("getZsType infers the zsType of Zenesis schemas", expect => {
    const alias = ZsTypeAlias.create(() => z.string(), scope).Declare("Text")
    expect(type_of(getZsType(alias))).to_equal(type<ZsDeclKind.TypeAlias>)
})

declare.it("getZsType infers the type of native Zod schemas", expect => {
    expect(type_of(getZsType(z.string()))).to_equal(type<"string">)
})

declare.it("$ZsTypeOf prefers zsType over type", expect => {
    expect(type<$ZsTypeOf<{ def: { zsType: "zs_lookup"; type: "custom" } }>>).to_equal(
        type<"zs_lookup">
    )
})

declare.it("$ZsTypeOf is never for definitions without a discriminator", expect => {
    expect(type<$ZsTypeOf<{ def: {} }>>).to_equal(type<never>)
})

it("getZsType rejects definitions without a discriminator", () => {
    expect(() => getZsType({ def: {} } as any)).toThrow("Definition has no type discriminator")
})
