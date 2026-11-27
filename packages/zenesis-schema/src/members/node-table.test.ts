import { ZsMemberKind, type ZsMemberNodeTable } from "@lib"
import { declare, type } from "declare-it"

declare.it("requires member discriminators on member definitions", expect => {
    type MemberDef = ZsMemberNodeTable[keyof ZsMemberNodeTable]["def"]
    expect(type<MemberDef extends { zsType: ZsMemberKind } ? true : false>).to_equal(type<true>)
    expect(type<Extract<"memberName", keyof MemberDef>>).to_equal(type<never>)
})
