import { ZsDeclKind, ZsTypeKind, ZodTypeNodeTable, ZsTypeNodeTable } from "@lib"
import { declare, type } from "declare-it"

type Discriminated = { def: { zsType: ZsTypeKind | ZsDeclKind } }

declare.it("native nodes have no Zenesis discriminator", expect => {
    type NativeNodes = ZodTypeNodeTable[keyof ZodTypeNodeTable]
    expect(type<Extract<NativeNodes, Discriminated>>).to_equal(type<never>)
})

declare.it("Zenesis nodes all have a Zenesis discriminator", expect => {
    type ZenesisNodes = ZsTypeNodeTable[keyof ZsTypeNodeTable]
    expect(type<Exclude<ZenesisNodes, Discriminated>>).to_equal(type<never>)
})

declare.it("native and Zenesis node tables share no keys", expect => {
    expect(type<Extract<keyof ZsTypeNodeTable, keyof ZodTypeNodeTable>>).to_equal(type<never>)
})
