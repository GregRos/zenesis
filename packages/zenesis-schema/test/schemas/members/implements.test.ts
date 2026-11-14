import {
    ZsMemberBody,
    ZsDeclProperty,
    ZsImplements,
    ZsInterface,
    ZsMemberKind
} from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../d-helpers.js"

const parent = ZsInterface.create(
    "Named",
    ZsMemberBody.create(() => [ZsDeclProperty.create("name", z.string())])
)
const member = ZsImplements.create(parent, "extends")
const child = ZsInterface.create(
    "Child",
    ZsMemberBody.create(() => [member])
)

it.each(["extends", "implements"] as const)("creates an %s member", kind => {
    const inherited = ZsImplements.create(parent, kind)
    expect(inherited).toBeInstanceOf(ZsImplements)
    expect(inherited.def).toMatchObject({
        zsType: ZsMemberKind.Implements,
        kind,
        implemented: parent
    })
    expect(inherited.shape).toBe(parent.shape)
})

it("validates an inherited shape as the only interface member", () => {
    expect(child.parse({ name: "Ada" })).toEqual({ name: "Ada" })
    expect(child.safeParse({})).toMatchObject({ success: false })
    expect(child.safeParse({ name: 1 })).toMatchObject({ success: false })
})

declare.it("infers the inherited interface output", expect => {
    expect(zs_type_of(child)).to_equal(type<{ name: string }>)
})
