import "../ts-text.js"
import { TsSourceBuilder, ZsWorld, type $ZsMonoLike } from "@lib"

const world = ZsWorld.create("members")
const A = world.ambient("A")

/** A property schema and the property it should become in an interface or class. */
const properties: [schema: $ZsMonoLike, expected: string][] = [
    [A, "a: A"],
    [A.optional(), "a?: A | undefined"],
    [A.exactOptional(), "a?: A"],
    [A.optional().readonly(), "readonly a?: A | undefined"],
    [A.readonly().optional(), "readonly a?: A | undefined"],
    [A.exactOptional().readonly(), "readonly a?: A"],
    // any non-exact optional adds `| undefined`
    [A.exactOptional().optional(), "a?: A | undefined"],
    [A.optional().exactOptional(), "a?: A | undefined"]
]

let nextFile = 0

/** Builds `kind Holder { <property a> }` and returns the declaration. */
function declare(kind: "interface" | "class", schema: $ZsMonoLike) {
    const file = world
        .file(function* () {
            yield this[kind](function* () {
                yield this.property(schema).Declare("a")
            }).Declare("Holder")
        })
        .Declare(`members-${nextFile++}.ts`)
    return new TsSourceBuilder({ root: "/" })._buildBlueprint(file).declarations.get("Holder")
}

describe.each(["interface", "class"] as const)("%s properties", kind => {
    it.each(properties)("%#: %s", (schema, expected) => {
        const body = kind === "class" ? `${expected};` : expected
        expect(declare(kind, schema)).toBeTs(
            `export declare ${kind} Holder {\n    ${body}\n}`,
            "statement"
        )
    })
})
