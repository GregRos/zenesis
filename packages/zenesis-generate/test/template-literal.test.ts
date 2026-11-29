import { TsEmitter } from "@lib"
import { TypeExprContext } from "@lib/expressions/type-expr-context"
import { NodeMap } from "@lib/utils/node-map"
import { SyntaxKind } from "@typescript/native/ast"
import { ZsFunction, ZsWorld } from "@zenesis/schema"
import { mkdtempSync, readFileSync, rmSync } from "fs"
import { tmpdir } from "os"
import { join } from "path"
import { z } from "zod"

const context = new TypeExprContext(
    NodeMap.create(() => {
        throw new Error("Unexpected declaration reference")
    })
)

const id = z.templateLiteral(["user_", z.number()])

function emit(build: (world: ZsWorld) => void): string {
    const directory = mkdtempSync(join(tmpdir(), "zenesis-template-"))
    try {
        const world = ZsWorld.create("models")
        build(world)
        new TsEmitter({ root: directory })._generateWorld(world)
        return readFileSync(join(directory, "file.ts"), "utf8").trim()
    } finally {
        rmSync(directory, { recursive: true, force: true })
    }
}

function emitAlias(schema: z.ZodType): string {
    const text = emit(world => {
        world
            .file(function* () {
                yield this.typeAlias(() => schema).Declare("T")
            })
            .Declare("file.ts")
    })
    return text.replace(/^export declare type T = /, "").replace(/;$/, "")
}

it("creates template literal type nodes", () => {
    expect(context.recurse(id).kind).toBe(SyntaxKind.TemplateLiteralType)
    expect(context.recurse(z.templateLiteral(["a", 1, true])).kind).toBe(SyntaxKind.LiteralType)
})

it.each([
    [z.templateLiteral(["user_", z.number()]), "`user_${number}`"],
    [z.templateLiteral([z.string(), "-", z.bigint()]), "`${string}-${bigint}`"],
    [
        z.templateLiteral(["hello, ", z.enum(["world", "there"]), "!"]),
        '`hello, ${"world" | "there"}!`'
    ],
    [z.templateLiteral([z.boolean(), z.literal(1)]), "`${boolean}${1}`"],
    [z.templateLiteral([z.number(), z.literal("-beta").optional()]), '`${number}${"-beta" | ""}`'],
    [z.templateLiteral([z.number().nullable()]), "`${number | null}`"],
    [z.templateLiteral(["[", id, "]"]), "`[${`user_${number}`}]`"],
    [z.templateLiteral(["a", 1, 2n, true, null, undefined, "b"]), '"a12truenullb"'],
    [z.templateLiteral([]), '""'],
    [z.templateLiteral(["`${x}\\", z.number()]), "`\\`\\${x}\\\\${number}`"]
])("emits %s", (schema, expected) => {
    expect(emitAlias(schema)).toBe(expected)
})

it("emits template literals nested in containers and declarations", () => {
    const text = emit(world => {
        world
            .file(function* () {
                const userId = this.typeAlias(() => id).Declare("UserId")
                yield userId
                yield this.typeAlias(() =>
                    z.object({
                        ids: z.array(userId),
                        raw: z.union([id, z.literal("anonymous")]).optional()
                    })
                ).Declare("Payload")
                yield this.interface(function* () {
                    yield this.property(id).Declare("id")
                    yield this.property(
                        ZsFunction.create(userId).returns(z.templateLiteral(["#", id]))
                    ).Declare("format")
                }).Declare("User")
            })
            .Declare("file.ts")
    })
    expect(text).toContain("export declare type UserId = `user_${number}`;")
    expect(text).toContain("ids: UserId[];")
    expect(text).toContain('raw?: (`user_${number}` | "anonymous") | undefined;')
    expect(text).toContain("id: `user_${number}`;")
    expect(text).toContain("format: (")
    expect(text).toContain("=> `#${`user_${number}`}`;")
})
