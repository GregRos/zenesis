import { __INTERNAL__ as coreInternal } from "@lib/core/index"
import { __INTERNAL__, __ZENESIS_IMPORT__ } from "@lib/symbols"
import { REGISTER, ZsMonoType, ZsTypeVar } from "@lib/core/index"
import { ZsMonoType as BasesMonoType } from "@lib/core/bases/index"
import { ZsTypeVar as GenericsTypeVar } from "@lib/core/generics/type-var"
import { REGISTER as OwnersRegister } from "@lib/core/owners/owner"
import { ZsDeclKind } from "@lib/declarations/index"
import { ZsMemberKind } from "@lib/members/index"
import { createImportReference, ZsModuleKind } from "@lib/modules/index"
import { createImportReference as moduleCreateImportReference } from "@lib/modules/body/create-import-reference"
import * as schema from "@lib"

it("exports the same kind enums from the public and experimental barrels", () => {
    expect(schema.ZsDeclKind).toBe(ZsDeclKind)
    expect(schema.ZsMemberKind).toBe(ZsMemberKind)
    expect(schema.ZsModuleKind).toBe(ZsModuleKind)
})

it("exports the same internal symbols from the top-level and core barrels", () => {
    expect(coreInternal).toBe(__INTERNAL__)
    expect(schema.__ZENESIS_IMPORT__).toBe(__ZENESIS_IMPORT__)
    expect(schema).not.toHaveProperty("__VALIDATES_LIKE__")
})

it("shares class and reference identities between barrel and module entry points", () => {
    expect(BasesMonoType).toBe(ZsMonoType)
    expect(GenericsTypeVar).toBe(ZsTypeVar)
    expect(OwnersRegister).toBe(REGISTER)
    expect(moduleCreateImportReference).toBe(createImportReference)
})
