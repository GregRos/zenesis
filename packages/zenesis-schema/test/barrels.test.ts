import { z } from "zod"
import { __INTERNAL__ as coreInternal } from "../lib/core/index.js"
import { __INTERNAL__, __ZENESIS_IMPORT__ } from "../lib/symbols.js"
import { ZsDeclKind, ZsInterface } from "../lib/declarations/index.js"
import { ZsMemberKind, ZsProperty } from "../lib/members/index.js"
import { DeclarationFactory, ZsDeclarationProvider, ZsModuleKind } from "../lib/modules/index.js"
import * as schema from "../lib/index.js"

it("exports the same kind enums from the public and experimental barrels", () => {
    expect(schema.ZsDeclKind).toBe(ZsDeclKind)
    expect(schema.ZsMemberKind).toBe(ZsMemberKind)
    expect(schema.ZsModuleKind).toBe(ZsModuleKind)
})

it("imports top-level barrels and composes declarations, members, and providers", () => {
    expect(coreInternal).toBe(__INTERNAL__)
    expect(schema.__ZENESIS_IMPORT__).toBe(__ZENESIS_IMPORT__)
    expect(schema).not.toHaveProperty("__VALIDATES_LIKE__")
    const provider = ZsDeclarationProvider.create(({ owner }) => {
        return [
            new DeclarationFactory(owner)
                .interface(function* () {
                    yield this.property(z.string()).Declare("value")
                })
                .Declare("Contract")
        ]
    })
    const contract = provider.provide({ def: { id: "root" } }).pull("Contract")
    expect(contract).toBeInstanceOf(ZsInterface)
    expect([...contract.members][0]).toBeInstanceOf(ZsProperty)
    expect(contract.parse({ value: "hello" })).toEqual({ value: "hello" })
})
