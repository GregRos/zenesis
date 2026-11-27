import {
    ZsExternalImport,
    ZsExternalModule,
    ZsModuleKind,
    ZsTypeAlias,
    __ZENESIS_IMPORT__,
    createImportReference,
    isZsWorldImport,
    isAnyImport
} from "@lib"
import { z } from "zod"
import { owner } from "@testing"

const alias = ZsTypeAlias.create(() => z.string(), owner()).Declare("Text")
const external = ZsExternalImport.create("External", ZsExternalModule.create("X"))

type Case = readonly [label: string, input: unknown]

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

describe("isAnyImport", () => {
    it("accepts world imports", () => {
        const reference = createImportReference({
            name: "Text",
            text: "Text",
            origin: { def: { zsType: ZsModuleKind.File } },
            deref: () => alias
        })
        expect(isAnyImport(reference)).toBe(true)
    })

    it("accepts external imports", () => {
        expect(isAnyImport(external)).toBe(true)
    })

    it.each<Case>([
        ["declarations", alias],
        ["null", null]
    ])("rejects %s", (_label, input) => {
        expect(isAnyImport(input)).toBe(false)
    })
})
