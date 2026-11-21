import { z } from "zod"
import { ZsMonoType as LegacyMonoType } from "../lib/core/mono-type.js"
import {
    createReference as legacyCreateReference,
    symVia as legacySymVia
} from "../lib/core/reference.js"
import { ZsRefKind } from "../lib/core/ref-kind.js"
import { ZsTypeVar as LegacyTypeVar } from "../lib/generics/type-var.js"
import { ZsTypeArg as LegacyTypeArg } from "../lib/generics/type-arg.js"
import { createImportReference as legacyCreateImportReference } from "../lib/containers/zenesis-import.js"
import {
    REGISTER,
    ZsStruct,
    ZsMonoType,
    ZsTypeVar,
    ZsTypeArg,
    getTypeArgObject,
    createReference,
    symVia,
    type ZsReferenceDef
} from "../lib/_new_2/core/index.js"
import { createImportReference } from "../lib/_new_2/modules/external-import/create-import-reference.js"
import { ZsMonoType as BasesMonoType } from "../lib/_new_2/core/bases/index.js"
import { ZsTypeVar as GenericsTypeVar } from "../lib/_new_2/core/generics/index.js"
import { REGISTER as OwnersRegister } from "../lib/_new_2/core/owners/index.js"
import { createReference as mergedCreateReference } from "../lib/_new_2/core/references.js"

it("shares class and reference identities between old and moved entry points", () => {
    expect(LegacyMonoType).toBe(ZsMonoType)
    expect(LegacyTypeVar).toBe(ZsTypeVar)
    expect(LegacyTypeArg).toBe(ZsTypeArg)
    expect(legacyCreateReference).toBe(createReference)
    expect(legacyCreateImportReference).toBe(createImportReference)
    expect(legacySymVia).toBe(symVia)
    expect(BasesMonoType).toBe(ZsMonoType)
    expect(GenericsTypeVar).toBe(ZsTypeVar)
    expect(OwnersRegister).toBe(REGISTER)
    expect(mergedCreateReference).toBe(createReference)
})

it("uses immutable struct definitions for type variables and preserves linked argument validation", () => {
    const original = ZsTypeVar.create("T")
    const variable = original.extends(z.string().min(2)).default(z.literal("ok"))
    expect(variable).toBeInstanceOf(ZsStruct)
    expect(Object.isFrozen(variable.def)).toBe(true)
    expect(original.def.extends).toBeInstanceOf(z.ZodUnknown)
    expect(variable.arg).toBeInstanceOf(LegacyTypeArg)
    expect(variable.arg.declaration).toBe(variable)
    expect(getTypeArgObject([variable])).toEqual({ T: variable.arg })
    expect(variable.arg.parse("hello")).toBe("hello")
    expect(variable.arg.safeParse("x").success).toBe(false)
    expect(variable.arg.def).not.toHaveProperty("owner")
})

it("keeps moved references lazy, cached, and recognizable through the old symbol", () => {
    let calls = 0
    const reference = createReference<ZsReferenceDef<z.ZodString>>(ZsRefKind.Import, {
        name: "Text",
        text: "Text",
        deref: () => {
            calls++
            return z.string()
        }
    })
    expect(legacySymVia in reference).toBe(true)
    expect(reference.isResolved).toBe(false)
    expect(calls).toBe(0)
    expect(reference.parse("hello")).toBe("hello")
    expect(reference.parse("again")).toBe("again")
    expect(reference.deref()).toBe(reference.deref())
    expect(calls).toBe(1)
})
