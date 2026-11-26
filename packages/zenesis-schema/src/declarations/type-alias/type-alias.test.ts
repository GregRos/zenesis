import { jest } from "@jest/globals"
import { ZsTypeAlias, ZsDeclKind, REGISTER } from "@lib"
import { OriginContextTracker } from "@lib/core/owners/owner-tracker"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../_testing/dit-helpers.js"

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

it("preserves recursive definitions", () => {
    type Tree = { name: string; children: Tree[] }
    const tree: ZsTypeAlias<"Tree", z.ZodType<Tree>> = ZsTypeAlias.create(() =>
        z.object({ name: z.string(), children: z.array(tree) })
    ).Declare("Tree", owner)
    const value = { name: "root", children: [{ name: "leaf", children: [] }] }
    expect(tree.parse(value)).toEqual(value)
    expect(tree.safeParse({ name: "root", children: [1] })).toMatchObject({ success: false })
})

it("uses its explicit owner, else the ambient owner", () => {
    const other = { [REGISTER]: () => "1" }
    OriginContextTracker.run(other, () => {
        expect(ZsTypeAlias.create(() => shape).Declare("Ambient").def.owner).toBe(other)
        expect(
            ZsTypeAlias.create(() => shape, owner)
                .describe("explicit")
                .Declare("Explicit").def.owner
        ).toBe(owner)
    })
})

declare.it("infers the alias output and native embedding", expect => {
    expect(zs_type_of(alias)).to_equal(type<{ name: string; age?: number; tags: string[] }>)
    expect(zs_type_of(z.array(alias))).to_equal(
        type<{ name: string; age?: number; tags: string[] }[]>
    )
})

declare.it("keeps literal definitions", expect => {
    const literal = ZsTypeAlias.create(() => z.literal("ready"), owner).Declare("Status")
    expect(zs_type_of(literal)).to_equal(type<"ready">)
})
