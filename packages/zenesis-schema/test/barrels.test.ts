import { z } from "zod"
import { __INTERNAL__ as coreInternal } from "../lib/_new_2/core/index.js"
import { __INTERNAL__ } from "../lib/_new_2/symbols.js"
import { ZsInterface } from "../lib/_new_2/declarations/index.js"
import { ZsProperty } from "../lib/_new_2/members/index.js"
import {
    DeclarationFactory,
    ZsDeclarationProvider
} from "../lib/_new_2/modules/index.js"

it("imports top-level barrels and composes declarations, members, and providers", () => {
    expect(coreInternal).toBe(__INTERNAL__)
    const provider = ZsDeclarationProvider.create(({ owner }) => {
        return [
            new DeclarationFactory(owner).interface(function* () {
                yield this.property(z.string()).Declare("value")
            }).Declare("Contract")
        ]
    })
    const contract = provider.provide({ def: { id: "root" } }).pull("Contract")
    expect(contract).toBeInstanceOf(ZsInterface)
    expect([...contract.members][0]).toBeInstanceOf(ZsProperty)
    expect(contract.parse({ value: "hello" })).toEqual({ value: "hello" })
})
