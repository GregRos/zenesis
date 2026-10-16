import { ZsFile } from "@lib/containers/file"
import { ZsForeignModule } from "@lib/containers/foreign-module"
import { foreignShape, ZsForeignImport } from "@lib/containers/foreign-import"
import { symActual, ZsModuleBody } from "@lib/containers/module-body"
import { ModuleScopedFactory } from "@lib/containers/module-builder"
import { ZsTypeAlias } from "@lib/declarations/alias"
import { ZsInstantiated } from "@lib/generics/made"
import { z } from "zod"
import { declare } from "declare-it"

it("creates files from module scopes", () => {
    const file = ZsFile.create("models", function* () {
        yield this.TypeAlias("Name", z.string())
    })

    expect(file).toBeInstanceOf(ZsFile)
    expect(file.name).toBe("models")
    expect(file.def.name).toBe("models")
    expect(file.isZenesis).toBe(true)
    expect(file.body).toBeInstanceOf(ZsModuleBody)
    expect([...file.body]).toHaveLength(1)
    expect(Reflect.get(file.proxy, symActual)).toBe(file)
})

it("caches and iterates module body exports", () => {
    const alias = ZsTypeAlias.create("Name", () => z.string())
    const body = ZsModuleBody.create(() => [alias])

    expect([...body]).toEqual([alias])
    expect([...body]).toEqual([alias])
})

it("creates foreign modules and imports", () => {
    const foreign = ZsForeignModule.create("external")
    const imported = foreign.import<{ id: number }>("Entity")
    const typeArgument = z.string()
    const instance = imported.make(typeArgument) as ZsInstantiated<
        typeof imported
    >

    expect(foreign.name).toBe("external")
    expect(foreign.isZenesis).toBe(false)
    expect(imported).toBeInstanceOf(ZsForeignImport)
    expect(imported.origin).toBe(foreign)
    expect(imported.name).toBe("Entity")
    expect(imported.shape[foreignShape]).toBe(true)
    expect(instance.typeArgs).toEqual([typeArgument])
    expect(instance.deref()).toBe(imported)
    expect(() => Reflect.apply(imported.make, imported, [])).toThrow(
        "Empty type arguments provided."
    )
})

it("constructs module factories", () => {
    const factory = new ModuleScopedFactory()
    const type = factory.TypeAlias("Text", z.string())
    const constant = factory.Const("VERSION", z.literal("1"))
    const variable = factory.Var("state", z.number())
    const mutable = factory.Let("ready", z.boolean())
    const callable = factory.Function("run", z.function({ output: z.void() }))

    expect(type).toBeInstanceOf(ZsTypeAlias)
    expect(type.parse("ok")).toBe("ok")
    expect([constant.def.style, variable.def.style, mutable.def.style]).toEqual(
        ["const", "var", "let"]
    )
    expect(callable.def.style).toBe("function")
})
