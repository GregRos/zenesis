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
    isClassMember,
    isInterfaceMember,
    isReferableType,
    isReferableTypeLike,
    isZsClassExtensible,
    isZsClassImplementable,
    isZsDeclarable,
    isZsDeclarableTypeLike,
    isZsInterfaceExtensible,
    isZsScopedTypeRef
} from "@lib"
import { z } from "zod"

const owner = { [REGISTER]: () => "0" }
const factory = new DeclarationFactory(owner)

it("distinguishes interface signatures from class constructors", () => {
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const call = ZsCall.create([fn], owner).Declare()
    const construct = ZsConstruct.create([fn], owner).Declare()
    const constructor = ZsConstructor.create(z.tuple([]), owner).Declare()

    for (const signature of [call, construct]) {
        expect(isInterfaceMember(signature)).toBe(true)
        expect(isClassMember(signature)).toBe(false)
    }
    expect(isClassMember(constructor)).toBe(true)
    expect(isInterfaceMember(constructor)).toBe(false)
})

it("recognizes scoped references without treating values or this as type references", () => {
    const declaration = factory.typeAlias(() => z.string()).Declare("Text")
    const generic = factory
        .forall("T")
        .typeAlias((_, args) => args.T)
        .Declare("Box")
    const variable = ZsTypeVar.create("T").arg
    const key = ZsMappedKeyRef.create("K", z.enum(["name"]))
    const external = ZsExternalImport.create("External")
    const value = ZsValue.create(z.string(), owner).Declare("value")

    for (const reference of [declaration, variable, key, external]) {
        expect(isReferableType(reference)).toBe(true)
        expect(isReferableTypeLike(reference)).toBe(true)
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
    expect(isReferableType(generic)).toBe(false)
    expect(isReferableTypeLike(generic)).toBe(true)
    expect(isZsDeclarable(value)).toBe(true)
    for (const other of [value, ZsThis.create(), null, undefined, {}, 42]) {
        expect(isReferableType(other)).toBe(false)
        expect(isReferableTypeLike(other)).toBe(false)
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
    const external = ZsExternalImport.create("External")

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
