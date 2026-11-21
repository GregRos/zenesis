import { z } from "zod"
import {
    REGISTER,
    ZsStruct,
    ZsMonoType,
    ZsTypeVar,
    ZsTypeArg,
    getTypeArgObject,
    createReference,
    ZsRefKind,
    symVia,
    type ZsReferenceDef
} from "../lib/core/index.js"
import { ZsMonoType as BasesMonoType } from "../lib/core/bases/index.js"
import { ZsTypeVar as GenericsTypeVar } from "../lib/core/generics/index.js"
import { REGISTER as OwnersRegister } from "../lib/core/owners/index.js"
import { createReference as mergedCreateReference } from "../lib/core/references.js"

it("shares class and reference identities between barrel and module entry points", () => {
    expect(BasesMonoType).toBe(ZsMonoType)
    expect(GenericsTypeVar).toBe(ZsTypeVar)
    expect(OwnersRegister).toBe(REGISTER)
    expect(mergedCreateReference).toBe(createReference)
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

it("keeps moved references lazy, cached, and recognizable through symVia", () => {
    let calls = 0
    const reference = createReference<ZsReferenceDef<z.ZodString>>(ZsRefKind.Import, {
        name: "Text",
        text: "Text",
        deref: () => {
            calls++
            return z.string()
        }
    })
    expect(reference.isResolved).toBe(false)
    expect(calls).toBe(0)
    expect(reference.parse("hello")).toBe("hello")
    expect(reference.parse("again")).toBe("again")
    expect(reference.deref()).toBe(reference.deref())
    expect(calls).toBe(1)
})
