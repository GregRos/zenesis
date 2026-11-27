import { z } from "zod"
import {
    DeclarationFactory,
    GenericDeclarationFactory,
    ZsClassBuilder,
    ZsEnumBuilder,
    ZsInterfaceBuilder,
    ZsTypeAliasBuilder,
    ZsValueBuilder
} from "@lib"
import { owner } from "@testing"

const scope = owner()
const factory = new DeclarationFactory(scope)
const definition = () => z.string()
const colors = { Red: "red" }
const annotation = z.number()

it("class returns a ZsClassBuilder owned by the factory", () => {
    const builder = factory.class(() => [])
    expect(builder).toBeInstanceOf(ZsClassBuilder)
    expect(builder).toMatchObject({ _extras: { owner: scope } })
})

it("interface returns a ZsInterfaceBuilder owned by the factory", () => {
    const builder = factory.interface(() => [])
    expect(builder).toBeInstanceOf(ZsInterfaceBuilder)
    expect(builder).toMatchObject({ _extras: { owner: scope } })
})

it("typeAlias returns a ZsTypeAliasBuilder with the definition, owned by the factory", () => {
    const builder = factory.typeAlias(definition)
    expect(builder).toBeInstanceOf(ZsTypeAliasBuilder)
    expect(builder).toMatchObject({ _attrs: { definition }, _extras: { owner: scope } })
})

it("enum returns a ZsEnumBuilder with the values, owned by the factory", () => {
    const builder = factory.enum(colors)
    expect(builder).toBeInstanceOf(ZsEnumBuilder)
    expect(builder).toMatchObject({ _attrs: { definition: colors }, _extras: { owner: scope } })
})

it("const returns a const ZsValueBuilder owned by the factory", () => {
    const builder = factory.const(annotation)
    expect(builder).toBeInstanceOf(ZsValueBuilder)
    expect(builder).toMatchObject({
        _attrs: { annotation, style: "const" },
        _extras: { owner: scope }
    })
})

it("let returns a let ZsValueBuilder owned by the factory", () => {
    const builder = factory.let(annotation)
    expect(builder).toBeInstanceOf(ZsValueBuilder)
    expect(builder).toMatchObject({
        _attrs: { annotation, style: "let" },
        _extras: { owner: scope }
    })
})

it("var returns a var ZsValueBuilder owned by the factory", () => {
    const builder = factory.var(annotation)
    expect(builder).toBeInstanceOf(ZsValueBuilder)
    expect(builder).toMatchObject({
        _attrs: { annotation, style: "var" },
        _extras: { owner: scope }
    })
})

it("function returns a function ZsValueBuilder owned by the factory", () => {
    const builder = factory.function(annotation)
    expect(builder).toBeInstanceOf(ZsValueBuilder)
    expect(builder).toMatchObject({
        _attrs: { annotation, style: "function" },
        _extras: { owner: scope }
    })
})

it("forall returns a generic factory with one type variable per name", () => {
    const generic = factory.forall("T", "U")
    expect(generic).toBeInstanceOf(GenericDeclarationFactory)
    expect(generic).toMatchObject({
        _owner: scope,
        _vars: [{ name: "T" }, { name: "U" }]
    })
})
