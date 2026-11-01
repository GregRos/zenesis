import {
    ZsDeclCallSignatures,
    ZsMemberKind,
    ZsDeclProperty,
    ZsFunction,
    ZsTypeAlias,
    ZsTypeKind,
    SchemaOf,
    getDefOf,
    getSchemaKindOf,
    getTypeKind
} from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"

declare.it("retains exact type discriminators and decoded outputs", expect => {
    const alias = ZsTypeAlias.create("Text", () => z.string())
    expect(type<typeof alias.def.type>).to_equal(type<ZsTypeKind.ZsTypeAlias>)
    expect(type<getDefOf<typeof alias>>).to_equal(type<typeof alias.def>)
    expect(type<typeof alias.type>).to_equal(type<ZsTypeKind.ZsTypeAlias>)
    expect(type<getSchemaKindOf<typeof alias>>).to_equal(
        type<ZsTypeKind.ZsTypeAlias>
    )
    expect(type<getSchemaKindOf<SchemaOf<ZsTypeKind.ZsTypeAlias>>>).to_equal(
        type<ZsTypeKind.ZsTypeAlias>
    )
    expect(type<z.infer<typeof alias>>).to_equal(type<string>)

    const aliasKind = getTypeKind(alias)
    expect(type<typeof aliasKind>).to_equal(type<ZsTypeKind.ZsTypeAlias>)

    const native = z.string()
    const nativeKind = getTypeKind(native)
    expect(type<typeof nativeKind>).to_equal(type<"string">)
    expect(type<getSchemaKindOf<typeof native>>).to_equal(type<"string">)
    expect(type<getDefOf<typeof native>>).to_equal(type<typeof native.def>)

    const builder = ZsFunction.create(alias)
    const fn = builder.returns(z.number())
    expect(type<typeof fn.def.type>).to_equal(type<ZsTypeKind.ZsFunction>)
    expect(type<z.infer<typeof fn>>).to_equal(type<(text: string) => number>)

    const signatures = ZsDeclCallSignatures.create(() => [fn])
    expect(type<typeof signatures.def.memberType>).to_equal(
        type<ZsMemberKind.CallSignature>
    )
    expect(type<Extract<"type", keyof typeof signatures.def>>).to_equal(
        type<never>
    )
    // @ts-expect-error Call signatures are members, not property schemas.
    ZsDeclProperty.create("callback", signatures)

    const composed = z.object({ text: alias.optional(), fn })
    expect(type<z.infer<typeof composed>>).to_equal(
        type<{ text?: string | undefined; fn: (text: string) => number }>
    )
})

declare.it("reads kinds from definitions without a legacy accessor", expect => {
    const schema = { def: { type: "zs-lookup" as const } }
    const kind = getTypeKind(schema)
    expect(type<typeof kind>).to_equal(type<"zs-lookup">)
    expect(type<getDefOf<typeof schema>>).to_equal(type<{ type: "zs-lookup" }>)
})
