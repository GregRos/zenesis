import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import {
    REGISTER,
    __ZENESIS_IMPORT__,
    createImportReference,
    DeclarationFactory,
    ZsDeclKind,
    ZsModuleKind
} from "@lib"
it("keeps import references lazy, cached, and marked as imports", () => {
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
    return new DeclarationFactory({ [REGISTER]: () => "Text" })
        .typeAlias(() => z.string())
        .Declare("Text")
}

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
