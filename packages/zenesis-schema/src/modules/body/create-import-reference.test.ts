import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import {
    __ZENESIS_IMPORT__,
    createImportReference,
    DeclarationFactory,
    ZsDeclKind,
    ZsModuleKind,
    ZsTypeAlias
} from "@lib"
import { owner } from "@testing"

it("keeps import references lazy, cached, and marked as imports", () => {
    let calls = 0
    const origin = { def: { zsType: ZsModuleKind.File } }
    const reference = createImportReference({
        name: "Text",
        text: "Text",
        origin,
        deref: () => {
            calls++
            return new DeclarationFactory(owner()).typeAlias(() => z.string()).Declare("Text")
        }
    })
    // The reference is a proxy, which toMatchObject cannot inspect.
    expect(reference.isResolved).toBe(false)
    expect(reference.origin).toBe(origin)
    expect(reference[__ZENESIS_IMPORT__]).toBe(true)
    expect(calls).toBe(0)
    expect(reference.parse("hello")).toBe("hello")
    expect(reference.parse("again")).toBe("again")
    expect(reference.deref()).toBe(reference.deref())
    expect(calls).toBe(1)
})

function textDeclaration() {
    return new DeclarationFactory(owner()).typeAlias(() => z.string()).Declare("Text")
}

function referenceTo(declaration: ReturnType<typeof textDeclaration>) {
    return createImportReference({
        name: "Text",
        text: "Text",
        origin: { def: { zsType: ZsModuleKind.File } },
        deref: () => declaration
    })
}

it("reports isResolved once dereferenced", () => {
    const reference = referenceTo(textDeclaration())
    reference.deref()
    expect(reference.isResolved).toBe(true)
})

it("returns undefined for properties the declaration lacks", () => {
    expect((referenceTo(textDeclaration()) as any).missing).toBeUndefined()
})

it("has the declaration's prototype", () => {
    expect(referenceTo(textDeclaration())).toBeInstanceOf(ZsTypeAlias)
})

it("has the properties of the reference and the declaration", () => {
    const reference = referenceTo(textDeclaration())
    expect("deref" in reference).toBe(true)
    expect("def" in reference).toBe(true)
    expect("missing" in reference).toBe(false)
})

it("lists the own keys of the reference and the declaration once each", () => {
    const declaration = textDeclaration()
    const keys = Reflect.ownKeys(referenceTo(declaration))
    expect(keys).toEqual(expect.arrayContaining(["name", "deref", __ZENESIS_IMPORT__, "def"]))
    expect(new Set(keys).size).toBe(keys.length)
})

it("describes own properties of the reference and the declaration", () => {
    const declaration = textDeclaration()
    const reference = referenceTo(declaration)
    expect(Object.getOwnPropertyDescriptor(reference, "text")).toMatchObject({ value: "Text" })
    expect(Object.getOwnPropertyDescriptor(reference, "def")).toMatchObject({
        value: declaration.def
    })
    expect(Object.keys(reference)).toEqual(expect.arrayContaining(["name", "def"]))
})

it("cannot have properties set", () => {
    expect(() => Object.assign(referenceTo(textDeclaration()), { name: "Other" })).toThrow(
        'Cannot set on import "Text"'
    )
})

it("cannot have properties deleted", () => {
    expect(() => delete (referenceTo(textDeclaration()) as any).name).toThrow(
        'Cannot delete on import "Text"'
    )
})

it("cannot have properties defined", () => {
    expect(() => Object.defineProperty(referenceTo(textDeclaration()), "x", { value: 1 })).toThrow(
        'Cannot define on import "Text"'
    )
})

declare.it("infers the dereferenced type of import references", expect => {
    const declaration = textDeclaration()
    const reference = createImportReference({
        name: "Text",
        text: "Text",
        origin: { def: { zsType: ZsModuleKind.File } },
        deref: () => declaration
    })
    expect(type_of(reference.deref())).to_equal(type<typeof declaration>)
})

declare.it("requires import reference origins to be modules", () => {
    const declaration = textDeclaration()
    createImportReference({
        name: "Text",
        text: "Text",
        origin: { def: { zsType: ZsModuleKind.External } },
        deref: () => declaration
    })
    createImportReference({
        name: "Text",
        text: "Text",
        // @ts-expect-error Reference origins must have a module kind.
        origin: { def: { zsType: ZsDeclKind.Class } },
        deref: () => declaration
    })
})

declare.it("requires import references to target declarations", () => {
    createImportReference({
        name: "Text",
        text: "Text",
        origin: { def: { zsType: ZsModuleKind.File } },
        // @ts-expect-error References must target declarations.

        deref: () => z.string()
    })
})
