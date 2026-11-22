import { z } from "zod"
import {
    REGISTER,
    ZsStruct,
    ZsMonoType,
    ZsTypeVar,
    ZsTypeArg,
    getTypeArgObject,
    __ZENESIS_IMPORT__
} from "../lib/core/index.js"
import { ZsMonoType as BasesMonoType } from "../lib/core/bases/index.js"
import { ZsTypeVar as GenericsTypeVar } from "../lib/core/generics/index.js"
import { REGISTER as OwnersRegister } from "../lib/core/owners/index.js"
import { createImportReference, DeclarationFactory, ZsModuleKind } from "../lib/modules/index.js"
import { createImportReference as moduleCreateImportReference } from "../lib/modules/declaration-provider/create-import-reference.js"
import { isZsWorldImport } from "../lib/utils/check/is-reference.js"

it("shares class and reference identities between barrel and module entry points", () => {
    expect(BasesMonoType).toBe(ZsMonoType)
    expect(GenericsTypeVar).toBe(ZsTypeVar)
    expect(OwnersRegister).toBe(REGISTER)
    expect(moduleCreateImportReference).toBe(createImportReference)
})

it("preserves type variable definitions and linked argument validation", () => {
    const original = ZsTypeVar.create("T")
    const variable = original.extends(z.string().min(2)).default(z.literal("ok"))
    expect(variable).toBeInstanceOf(ZsStruct)
    expect(Object.isFrozen(variable.def)).toBe(false)
    expect(original.def.extends).toBeInstanceOf(z.ZodUnknown)
    expect(variable.arg).toBeInstanceOf(ZsTypeArg)
    expect(variable.arg.declaration).toBe(variable)
    expect(getTypeArgObject([variable])).toEqual({ T: variable.arg })
    expect(variable.arg.parse("hello")).toBe("hello")
    expect(variable.arg.safeParse("x").success).toBe(false)
    expect(variable.arg.def).not.toHaveProperty("owner")
})

it("keeps import references lazy, cached, and recognizable through their true marker", () => {
    let calls = 0
    const origin = { def: { zsType: ZsModuleKind.File } }
    const reference = createImportReference({
        name: "Text",
        text: "Text",
        origin,
        deref: () => {
            calls++
            return new DeclarationFactory({ [REGISTER]: () => "Text" })
                .typeAlias(() => z.string())
                .Declare("Text")
        }
    })
    expect(reference.isResolved).toBe(false)
    expect(reference[__ZENESIS_IMPORT__]).toBe(true)
    expect(isZsWorldImport(reference)).toBe(true)
    expect(isZsWorldImport({ [__ZENESIS_IMPORT__]: false })).toBe(false)
    expect(isZsWorldImport({ [__ZENESIS_IMPORT__]: "zs_import" })).toBe(false)
    expect(isZsWorldImport(null)).toBe(false)
    expect(reference.origin).toBe(origin)
    expect(calls).toBe(0)
    expect(reference.parse("hello")).toBe("hello")
    expect(reference.parse("again")).toBe("again")
    expect(reference.deref()).toBe(reference.deref())
    expect(calls).toBe(1)
})
