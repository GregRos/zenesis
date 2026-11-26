import {
    DeclarationFactory,
    REGISTER,
    ZsCall,
    ZsConstruct,
    ZsConstructor,
    ZsExternalImport,
    ZsFunction,
    ZsMappedKeyRef,
    ZsThis,
    ZsTypeVar,
    ZsValue,
    isZsClassMember,
    isZsInterfaceMember,
    isZsReferableType,
    isZsReferableTypeLike,
    isZsClassExtensible,
    isZsClassImplementable,
    isZsDeclarable,
    isZsDeclarableTypeLike,
    isZsInterfaceExtensible,
    isZsScopedTypeRef,
    ZsExternalModule
} from "@lib"
import { z } from "zod"
import { __ZENESIS_IMPORT__ } from "@lib/symbols"
import { createImportReference, ZsModuleKind } from "@lib/modules/index"
import { isZsWorldImport } from "@lib/utils/check/is-reference"
import { isZsCallSignatures } from "@lib/utils/check/is-member"

const owner = { [REGISTER]: () => "0" }
const factory = new DeclarationFactory(owner)

it("distinguishes interface signatures from class constructors", () => {
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const call = ZsCall.create([fn], owner).Declare()
    const construct = ZsConstruct.create([fn], owner).Declare()
    const constructor = ZsConstructor.create(z.tuple([]), owner).Declare()

    for (const signature of [call, construct]) {
        expect(isZsInterfaceMember(signature)).toBe(true)
        expect(isZsClassMember(signature)).toBe(false)
    }
    expect(isZsClassMember(constructor)).toBe(true)
    expect(isZsInterfaceMember(constructor)).toBe(false)
})

it("recognizes scoped references without treating values or this as type references", () => {
    const declaration = factory.typeAlias(() => z.string()).Declare("Text")
    const generic = factory
        .forall("T")
        .typeAlias((_, args) => args.T)
        .Declare("Box")
    const variable = ZsTypeVar.create("T").arg
    const key = ZsMappedKeyRef.create("K", z.enum(["name"]))
    const external = ZsExternalImport.create("External", ZsExternalModule.create("X"))
    const value = ZsValue.create(z.string(), owner).Declare("value")

    for (const reference of [declaration, variable, key, external]) {
        expect(isZsReferableType(reference)).toBe(true)
        expect(isZsReferableTypeLike(reference)).toBe(true)
    }
    for (const scoped of [variable, key]) {
        expect(isZsScopedTypeRef(scoped)).toBe(true)
        expect(isZsDeclarable(scoped)).toBe(false)
        expect(isZsDeclarableTypeLike(scoped)).toBe(false)
    }
    expect(isZsDeclarable(declaration)).toBe(true)
    expect(isZsDeclarable(external)).toBe(true)
    expect(isZsDeclarableTypeLike(declaration)).toBe(true)
    expect(isZsDeclarableTypeLike(generic)).toBe(true)
    expect(isZsReferableType(generic)).toBe(false)
    expect(isZsReferableTypeLike(generic)).toBe(true)
    expect(isZsDeclarable(value)).toBe(true)
    for (const other of [value, ZsThis.create(), null, undefined, {}, 42]) {
        expect(isZsReferableType(other)).toBe(false)
        expect(isZsReferableTypeLike(other)).toBe(false)
    }
})

it("checks the generic behind an instantiation when selecting heritage types", () => {
    const genericClass = factory
        .forall("T")
        .class(() => [])
        .Declare("Base")
    const genericInterface = factory
        .forall("T")
        .interface(() => [])
        .Declare("Contract")
    const genericAlias = factory
        .forall("T")
        .typeAlias((_, args) => args.T)
        .Declare("Alias")
    const classInstance = genericClass.make(z.string())
    const interfaceInstance = genericInterface.make(z.string())
    const aliasInstance = genericAlias.make(z.string())
    const external = ZsExternalImport.create("External", ZsExternalModule.create("X"))

    for (const base of [classInstance, external]) {
        expect(isZsClassExtensible(base)).toBe(true)
        expect(isZsInterfaceExtensible(base)).toBe(true)
        expect(isZsClassImplementable(base)).toBe(true)
    }
    expect(isZsClassExtensible(interfaceInstance)).toBe(false)
    expect(isZsInterfaceExtensible(interfaceInstance)).toBe(true)
    expect(isZsClassImplementable(interfaceInstance)).toBe(true)
    for (const other of [aliasInstance, genericClass, genericInterface, null, {}]) {
        expect(isZsClassExtensible(other)).toBe(false)
        expect(isZsInterfaceExtensible(other)).toBe(false)
        expect(isZsClassImplementable(other)).toBe(false)
    }
})

it("recognizes world imports only by a true import marker", () => {
    const reference = createImportReference({
        name: "Text",
        text: "Text",
        origin: { def: { zsType: ZsModuleKind.File } },
        deref: () => factory.typeAlias(() => z.string()).Declare("Text")
    })
    expect(isZsWorldImport(reference)).toBe(true)
    for (const other of [
        { [__ZENESIS_IMPORT__]: false },
        { [__ZENESIS_IMPORT__]: "zs_import" },
        null
    ]) {
        expect(isZsWorldImport(other)).toBe(false)
    }
})

it("recognizes call signatures but not function schemas", () => {
    const fn = ZsFunction.create(z.string()).returns(z.number())
    expect(isZsCallSignatures(ZsCall.create([fn], owner).Declare())).toBe(true)
    expect(isZsCallSignatures(fn)).toBe(false)
})
