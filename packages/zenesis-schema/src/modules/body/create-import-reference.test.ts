import { z } from "zod"
import { REGISTER, __ZENESIS_IMPORT__ } from "@lib/core/index"
import { createImportReference, DeclarationFactory, ZsModuleKind } from "@lib/modules/index"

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
