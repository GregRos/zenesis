import { jest } from "@jest/globals"
import { ZsTypeAlias, ZsDeclKind, REGISTER } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../../test/d-helpers.js"

const owner = { [REGISTER]: jest.fn(() => "0") }
const shape = z.object({
    name: z.string(),
    age: z.number().optional(),
    tags: z.array(z.string())
})
const alias = ZsTypeAlias.create(() => shape, owner).Declare("Profile")

it("creates a named alias with its definition", () => {
    expect(alias).toBeInstanceOf(ZsTypeAlias)
    expect(alias.resolveDefinition()).toBe(shape)
    expect(alias.def).toMatchObject({
        type: "custom",
        zsType: ZsDeclKind.TypeAlias,
        name: "Profile",
        definition: expect.any(Function)
    })
})

it("evaluates and caches a lazy definition", () => {
    let evaluations = 0
    const lazy = ZsTypeAlias.create(() => {
        evaluations++
        return shape
    }, owner).Declare("Lazy")
    expect("actsLike" in lazy).toBe(false)
    expect(evaluations).toBe(0)
    expect(lazy._zod.optin).toBeUndefined()
    expect(evaluations).toBe(1)
    expect(lazy.parse({ name: "Ada", tags: [] })).toEqual({ name: "Ada", tags: [] })
    expect(lazy.resolveDefinition()).toBe(shape)
    expect(evaluations).toBe(1)
})

it("validates the aliased object shape", () => {
    expect(alias.parse({ name: "Ada", tags: ["author"] })).toEqual({
        name: "Ada",
        tags: ["author"]
    })
    expect(alias.parse({ name: "Ada", age: 30, tags: [] })).toEqual({
        name: "Ada",
        age: 30,
        tags: []
    })
    expect(alias.safeParse({ name: "Ada", tags: [1] })).toMatchObject({
        success: false
    })
})

declare.it("infers the alias output and native embedding", expect => {
    expect(zs_type_of(alias)).to_equal(type<{ name: string; age?: number; tags: string[] }>)
    expect(zs_type_of(z.array(alias))).to_equal(
        type<{ name: string; age?: number; tags: string[] }[]>
    )
})
