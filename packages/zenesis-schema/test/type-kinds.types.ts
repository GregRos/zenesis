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
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "./d-helpers.js"

declare.it("retains exact type discriminators and decoded outputs", expect => {
    const alias = ZsTypeAlias.create("Text", () => z.string())
    expect(type_of(alias.def.type)).to_equal(type<ZsTypeKind.TypeAlias>)
    expect(type<getDefOf<typeof alias>>).to_equal(type_of(alias.def))
    expect(type_of(alias.type)).to_equal(type<ZsTypeKind.TypeAlias>)
    expect(type<getSchemaKindOf<typeof alias>>).to_equal(
        type<ZsTypeKind.TypeAlias>
    )
    expect(type<getSchemaKindOf<SchemaOf<ZsTypeKind.TypeAlias>>>).to_equal(
        type<ZsTypeKind.TypeAlias>
    )
    expect(zs_type_of(alias)).to_equal(type<string>)

    const aliasKind = getTypeKind(alias)
    expect(type_of(aliasKind)).to_equal(type<ZsTypeKind.TypeAlias>)

    const native = z.string()
    const nativeKind = getTypeKind(native)
    expect(type_of(nativeKind)).to_equal(type<"string">)
    expect(type<getSchemaKindOf<typeof native>>).to_equal(type<"string">)
    expect(type<getDefOf<typeof native>>).to_equal(type_of(native.def))

    const builder = ZsFunction.create(alias)
    const fn = builder.returns(z.number())
    expect(type_of(fn.def.type)).to_equal(type<ZsTypeKind.ZsFunction>)
    expect(zs_type_of(fn)).to_equal(type<(text: string) => number>)

    const signatures = ZsDeclCallSignatures.create([fn])
    expect(type_of(signatures.def.type)).to_equal(
        type<ZsMemberKind.CallSignature>
    )
    expect(type<Extract<"member", keyof typeof signatures.def>>).to_equal(
        type<never>
    )
    // @ts-expect-error Call signatures are members, not property schemas.
    ZsDeclProperty.create("callback", signatures)

    const composed = z.object({ text: alias.optional(), fn })
    expect(zs_type_of(composed)).to_equal(
        type<{ text?: string | undefined; fn: (text: string) => number }>
    )
})

declare.it("reads kinds from definitions without a legacy accessor", expect => {
    const schema = { def: { type: "zs-lookup" as const } }
    const kind = getTypeKind(schema)
    expect(type_of(kind)).to_equal(type<"zs-lookup">)
    expect(type<getDefOf<typeof schema>>).to_equal(type<{ type: "zs-lookup" }>)
})
