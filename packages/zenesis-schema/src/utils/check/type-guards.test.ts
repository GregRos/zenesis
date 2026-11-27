import {
    DeclarationFactory,
    ZsCall,
    ZsConstruct,
    ZsConstructor,
    ZsExternalImport,
    ZsExternalModule,
    ZsFunction,
    ZsMappedKeyRef,
    ZsModuleKind,
    ZsProperty,
    ZsThis,
    ZsTypeVar,
    ZsValue,
    __ZENESIS_IMPORT__,
    createImportReference,
    isZsCallSignatures,
    isZsClassExtensible,
    isZsClassImplementable,
    isZsClassMember,
    isZsDeclarable,
    isZsDeclarableTypeLike,
    isZsInterfaceExtensible,
    isZsInterfaceMember,
    isZsReferableType,
    isZsReferableTypeLike,
    isZsScopedTypeRef,
    isZsWorldImport
} from "@lib"
import { z } from "zod"
import { owner } from "@testing"

const scope = owner()
const factory = new DeclarationFactory(scope)
const fn = ZsFunction.create(z.string()).returns(z.number())

const property = ZsProperty.create(z.string(), scope).Declare("name")
const call = ZsCall.create([fn], scope).Declare()
const construct = ZsConstruct.create([fn], scope).Declare()
const constructor = ZsConstructor.create(z.tuple([]), scope).Declare()

const alias = factory.typeAlias(() => z.string()).Declare("Text")
const classDecl = factory.class(() => []).Declare("Class")
const interfaceDecl = factory.interface(() => []).Declare("Contract")
const value = ZsValue.create(z.string(), scope).Declare("value")
const typeArg = ZsTypeVar.create("T").arg
const keyRef = ZsMappedKeyRef.create("K", z.enum(["name"]))
const external = ZsExternalImport.create("External", ZsExternalModule.create("X"))
const genericAlias = factory
    .forall("T")
    .typeAlias((_, { T }) => T)
    .Declare("Alias")
const genericClass = factory
    .forall("T")
    .class(() => [])
    .Declare("Base")
const genericInterface = factory
    .forall("T")
    .interface(() => [])
    .Declare("GenericContract")
const classInstance = genericClass.make(z.string())
const interfaceInstance = genericInterface.make(z.string())
const aliasInstance = genericAlias.make(z.string())

type Case = readonly [label: string, input: unknown]

const nonSchemas: Case[] = [
    ["null", null],
    ["undefined", undefined],
    ["a plain object", {}],
    ["a number", 42]
]

describe("isZsInterfaceMember", () => {
    it.each<Case>([
        ["properties", property],
        ["call signatures", call],
        ["construct signatures", construct]
    ])("accepts %s", (_label, input) => {
        expect(isZsInterfaceMember(input)).toBe(true)
    })

    it("rejects class constructors", () => {
        expect(isZsInterfaceMember(constructor)).toBe(false)
    })
})

describe("isZsClassMember", () => {
    it.each<Case>([
        ["properties", property],
        ["class constructors", constructor]
    ])("accepts %s", (_label, input) => {
        expect(isZsClassMember(input)).toBe(true)
    })

    it.each<Case>([
        ["call signatures", call],
        ["construct signatures", construct]
    ])("rejects %s", (_label, input) => {
        expect(isZsClassMember(input)).toBe(false)
    })
})

describe("isZsCallSignatures", () => {
    it("accepts call signatures", () => {
        expect(isZsCallSignatures(call)).toBe(true)
    })

    it.each<Case>([
        ["function schemas", fn],
        ["construct signatures", construct]
    ])("rejects %s", (_label, input) => {
        expect(isZsCallSignatures(input)).toBe(false)
    })
})

describe("isZsReferableType", () => {
    it.each<Case>([
        ["declared types", alias],
        ["type arguments", typeArg],
        ["mapped key references", keyRef],
        ["external imports", external]
    ])("accepts %s", (_label, input) => {
        expect(isZsReferableType(input)).toBe(true)
    })

    it.each<Case>([
        ["generics", genericAlias],
        ["values", value],
        ["this", ZsThis.create()],
        ...nonSchemas
    ])("rejects %s", (_label, input) => {
        expect(isZsReferableType(input)).toBe(false)
    })
})

describe("isZsReferableTypeLike", () => {
    it.each<Case>([
        ["declared types", alias],
        ["type arguments", typeArg],
        ["mapped key references", keyRef],
        ["external imports", external],
        ["generics", genericAlias]
    ])("accepts %s", (_label, input) => {
        expect(isZsReferableTypeLike(input)).toBe(true)
    })

    it.each<Case>([["values", value], ["this", ZsThis.create()], ...nonSchemas])(
        "rejects %s",
        (_label, input) => {
            expect(isZsReferableTypeLike(input)).toBe(false)
        }
    )
})

describe("isZsScopedTypeRef", () => {
    it.each<Case>([
        ["type arguments", typeArg],
        ["mapped key references", keyRef]
    ])("accepts %s", (_label, input) => {
        expect(isZsScopedTypeRef(input)).toBe(true)
    })

    it.each<Case>([
        ["declared types", alias],
        ["external imports", external]
    ])("rejects %s", (_label, input) => {
        expect(isZsScopedTypeRef(input)).toBe(false)
    })
})

describe("isZsDeclarableTypeLike", () => {
    it.each<Case>([
        ["declared types", alias],
        ["generics", genericAlias]
    ])("accepts %s", (_label, input) => {
        expect(isZsDeclarableTypeLike(input)).toBe(true)
    })

    it.each<Case>([
        ["type arguments", typeArg],
        ["mapped key references", keyRef]
    ])("rejects %s", (_label, input) => {
        expect(isZsDeclarableTypeLike(input)).toBe(false)
    })
})

describe("isZsDeclarable", () => {
    it.each<Case>([
        ["declared types", alias],
        ["generics", genericAlias],
        ["external imports", external],
        ["values", value]
    ])("accepts %s", (_label, input) => {
        expect(isZsDeclarable(input)).toBe(true)
    })

    it.each<Case>([
        ["type arguments", typeArg],
        ["mapped key references", keyRef]
    ])("rejects %s", (_label, input) => {
        expect(isZsDeclarable(input)).toBe(false)
    })
})

describe("isZsClassExtensible", () => {
    it.each<Case>([
        ["classes", classDecl],
        ["generic class instantiations", classInstance],
        ["external imports", external]
    ])("accepts %s", (_label, input) => {
        expect(isZsClassExtensible(input)).toBe(true)
    })

    it.each<Case>([
        ["interfaces", interfaceDecl],
        ["generic interface instantiations", interfaceInstance],
        ["type-alias instantiations", aliasInstance],
        ["uninstantiated generic classes", genericClass],
        ...nonSchemas
    ])("rejects %s", (_label, input) => {
        expect(isZsClassExtensible(input)).toBe(false)
    })
})

describe("isZsInterfaceExtensible", () => {
    it.each<Case>([
        ["classes", classDecl],
        ["interfaces", interfaceDecl],
        ["generic class instantiations", classInstance],
        ["generic interface instantiations", interfaceInstance],
        ["external imports", external]
    ])("accepts %s", (_label, input) => {
        expect(isZsInterfaceExtensible(input)).toBe(true)
    })

    it.each<Case>([
        ["type-alias instantiations", aliasInstance],
        ["uninstantiated generic interfaces", genericInterface],
        ...nonSchemas
    ])("rejects %s", (_label, input) => {
        expect(isZsInterfaceExtensible(input)).toBe(false)
    })
})

describe("isZsClassImplementable", () => {
    it.each<Case>([
        ["classes", classDecl],
        ["interfaces", interfaceDecl],
        ["generic class instantiations", classInstance],
        ["generic interface instantiations", interfaceInstance],
        ["external imports", external]
    ])("accepts %s", (_label, input) => {
        expect(isZsClassImplementable(input)).toBe(true)
    })

    it.each<Case>([
        ["type-alias instantiations", aliasInstance],
        ["uninstantiated generic classes", genericClass],
        ...nonSchemas
    ])("rejects %s", (_label, input) => {
        expect(isZsClassImplementable(input)).toBe(false)
    })
})

describe("isZsWorldImport", () => {
    it("accepts import references", () => {
        const reference = createImportReference({
            name: "Text",
            text: "Text",
            origin: { def: { zsType: ZsModuleKind.File } },
            deref: () => alias
        })
        expect(isZsWorldImport(reference)).toBe(true)
    })

    it.each<Case>([
        ["a false import marker", { [__ZENESIS_IMPORT__]: false }],
        ["a non-boolean import marker", { [__ZENESIS_IMPORT__]: "zs_import" }],
        ["external imports", external],
        ["null", null]
    ])("rejects %s", (_label, input) => {
        expect(isZsWorldImport(input)).toBe(false)
    })
})
