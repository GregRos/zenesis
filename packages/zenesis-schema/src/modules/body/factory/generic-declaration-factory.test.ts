import { z } from "zod"
import {
    DeclarationFactory,
    GenericDeclarationFactory,
    ZsGenericClassBuilder,
    ZsGenericInterfaceBuilder,
    ZsGenericTypeAliasBuilder,
    ZsTypeVar
} from "@lib"
import { owner } from "@testing"

const scope = owner()
const factory = new DeclarationFactory(scope).forall("T", "U")
const varsOf = (generic: object) => (generic as unknown as { _vars: ZsTypeVar[] })._vars

it("where returns a new generic factory with the named variable replaced", () => {
    const replacement = ZsTypeVar.create("T").extends(z.string())
    const refined = factory.where("T", () => replacement)
    expect(refined).toBeInstanceOf(GenericDeclarationFactory)
    expect(refined).not.toBe(factory)
    expect(varsOf(refined)).toEqual([replacement, varsOf(factory)[1]])
    expect(varsOf(factory)[0]).not.toBe(replacement)
})

it("where passes the current variable and references to the others", () => {
    const [T, U] = varsOf(factory.where("T", (current, { U }) => current.extends(U)))
    expect(T.name).toBe("T")
    expect(T.def.extends).toBe(U.arg)
})

const definition = () => z.string()

it("class returns a ZsGenericClassBuilder with the factory's variables and owner", () => {
    const builder = factory.class(() => [])
    expect(builder).toBeInstanceOf(ZsGenericClassBuilder)
    expect(builder).toMatchObject({ _attrs: { vars: varsOf(factory) }, _extras: { owner: scope } })
})

it("interface returns a ZsGenericInterfaceBuilder with the factory's variables and owner", () => {
    const builder = factory.interface(() => [])
    expect(builder).toBeInstanceOf(ZsGenericInterfaceBuilder)
    expect(builder).toMatchObject({ _attrs: { vars: varsOf(factory) }, _extras: { owner: scope } })
})

it("typeAlias returns a ZsGenericTypeAliasBuilder with the definition, the factory's variables, and owner", () => {
    const builder = factory.typeAlias(definition)
    expect(builder).toBeInstanceOf(ZsGenericTypeAliasBuilder)
    expect(builder).toMatchObject({
        _attrs: { definition, vars: varsOf(factory) },
        _extras: { owner: scope }
    })
})
