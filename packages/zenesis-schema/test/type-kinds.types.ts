import {
    ZsCall,
    ZsMemberKind,
    ZsProperty,
    REGISTER,
    ZsFunction,
    ZsTypeAlias,
    ZsDeclKind,
    ZsTypeKind,
    ZsMonoLike,
    ZodTypeNodeTable,
    ZsTypeNodeTable,
    $ZsTypeOf,
    getZsType
} from "@lib"
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "./d-helpers.js"

const owner = { [REGISTER]: () => "0" }

declare.it("retains exact type discriminators and decoded outputs", expect => {
    const alias = ZsTypeAlias.create(() => z.string(), owner).Declare("Text")
    expect(type_of(alias.def.zsType)).to_equal(type<ZsDeclKind.TypeAlias>)
    expect(type_of(alias.type)).to_equal(type<"custom">)
    expect(type_of(alias.def.type)).to_equal(type<"custom">)
    expect(
        type<typeof alias.def extends z.core.$ZodTypeDef ? true : false>
    ).to_equal(type<true>)
    expect(type<$ZsTypeOf<typeof alias>>).to_equal(type<ZsDeclKind.TypeAlias>)
    expect(
        type<$ZsTypeOf<ZsMonoLike & { def: { zsType: ZsDeclKind.TypeAlias } }>>
    ).to_equal(type<ZsDeclKind.TypeAlias>)
    expect(zs_type_of(alias)).to_equal(type<string>)

    const aliasKind = getZsType(alias)
    expect(type_of(aliasKind)).to_equal(type<ZsDeclKind.TypeAlias>)

    const native = z.string()
    const nativeKind = getZsType(native)
    expect(type_of(nativeKind)).to_equal(type<"string">)
    expect(type<$ZsTypeOf<typeof native>>).to_equal(type<"string">)

    const builder = ZsFunction.create(alias)
    const fn = builder.returns(z.number())
    expect(type_of(fn.def.zsType)).to_equal(type<ZsTypeKind.ZsFunction>)
    expect(zs_type_of(fn)).to_equal(type<(text: string) => number>)

    const signatures = ZsCall.create([fn], owner).Declare()
    expect(type_of(signatures.def.zsType)).to_equal(
        type<ZsMemberKind.CallSignature>
    )
    expect(type<Extract<"member", keyof typeof signatures.def>>).to_equal(
        type<never>
    )
    // @ts-expect-error Call signatures are members, not property schemas.
    ZsProperty.create(signatures, owner)

    const composed = z.object({ text: alias.optional(), fn })
    expect(zs_type_of(composed)).to_equal(
        type<{ text?: string | undefined; fn: (text: string) => number }>
    )
})

declare.it("separates native and Zenesis schema node tables", expect => {
    type NativeNodes = ZodTypeNodeTable[keyof ZodTypeNodeTable]
    type ZenesisNodes = ZsTypeNodeTable[keyof ZsTypeNodeTable]
    expect(
        type<Extract<NativeNodes, { def: { zsType: ZsTypeKind | ZsDeclKind } }>>
    ).to_equal(type<never>)
    expect(
        type<
            Exclude<
                ZenesisNodes,
                { def: { zsType: ZsTypeKind | ZsDeclKind } }
            >
        >
    ).to_equal(type<never>)
    expect(
        type<Extract<keyof ZsTypeNodeTable, keyof ZodTypeNodeTable>>
    ).to_equal(type<never>)
})

declare.it(
    "preserves native input and output constraints for mono schemas",
    expect => {
        const native: ZsMonoLike<boolean> = z.boolean()
        const custom: ZsMonoLike<boolean> = ZsTypeAlias.create(
            () => z.boolean(),
            owner
        ).Declare("Flag")
        expect(zs_type_of(native)).to_equal(type<boolean>)
        expect(zs_type_of(custom)).to_equal(type<boolean>)
        // @ts-expect-error Native string schemas are not boolean schemas.
        const wrongNative: ZsMonoLike<boolean> = z.string()
        // @ts-expect-error Custom schemas retain their decoded type constraints.
        const wrongCustom: ZsMonoLike<boolean> = ZsTypeAlias.create(
            () => z.string(),
            owner
        ).Declare("Text")
    }
)
