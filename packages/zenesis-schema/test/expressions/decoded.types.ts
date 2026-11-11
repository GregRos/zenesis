import {
    ZsAstExpr,
    ZsExternalModule,
    ZsKeyof,
    ZsLookup,
    ZsMappedKeyRef,
    ZsMapped,
    ZsThis
} from "@lib"
import { declare, type } from "declare-it"
import type { TypeNode } from "@typescript/native/ast"
import { z } from "zod"
import { zs_type_of } from "../d-helpers.js"

declare.it("decodes keys and indexed accesses", expect => {
    const target = z.object({ name: z.string(), count: z.number() })
    const keys = ZsKeyof.create(target)
    expect(zs_type_of(keys)).to_equal(type<"name" | "count">)

    const name = ZsLookup.create(target, z.literal("name"))
    expect(zs_type_of(name)).to_equal(type<string>)

    const count = ZsLookup.create(target, z.literal("count"))
    expect(zs_type_of(count)).to_equal(type<number>)

    const either = ZsLookup.create(target, z.enum(["name", "count"]))
    expect(zs_type_of(either)).to_equal(type<string | number>)
})

declare.it(
    "decodes mapped key references using their source schema",
    expect => {
        const key = ZsMappedKeyRef.create("K", z.enum(["name", "count"]))
        expect(zs_type_of(key)).to_equal(type<"name" | "count">)

        const numericKey = ZsMappedKeyRef.create("N", z.literal(42))
        expect(zs_type_of(numericKey)).to_equal(type<42>)
    }
)

declare.it(
    "decodes AST expressions using their supplied validation schema",
    expect => {
        const node = {} as TypeNode
        const expression = ZsAstExpr.create(node, z.array(z.string()))
        expect(zs_type_of(expression)).to_equal(type<string[]>)

        const nullable = expression.nullable()
        expect(zs_type_of(nullable)).to_equal(type<string[] | null>)

        const optional = nullable.optional()
        expect(zs_type_of(optional)).to_equal(type<string[] | null | undefined>)
    }
)

declare.it("preserves declared foreign types through instantiation", expect => {
    const module = ZsExternalModule.create("external")
    const imported = module.import<{ id: number; label?: string }>("Entity")
    expect(zs_type_of(imported)).to_equal(type<{ id: number; label?: string }>)

    const instantiated = imported.make(z.string())
    expect(zs_type_of(instantiated)).to_equal(
        type<{ id: number; label?: string }>
    )
})

declare.it("retains the unrestricted decoded this type", expect => {
    const self = ZsThis.create()
    expect(zs_type_of(self)).to_equal(type<any>)
})

declare.it(
    "decodes mapped values as values rather than Zod schema instances",
    expect => {
        const builder = ZsMapped.create("K")
        const keys = builder.in(z.enum(["a", "b"]))
        const mapped = keys.to(() => z.number())
        expect(zs_type_of(mapped)).to_equal(type<Record<"a" | "b", number>>)

        const remapped = mapped.as(() => z.literal("result"))
        expect(zs_type_of(remapped)).to_equal(type<Record<"result", number>>)
    }
)
