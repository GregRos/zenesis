import { testOwner, testWorld } from "./test-owner.js"
import "./ts-text.js"
import { jest } from "@jest/globals"
import { TypeExprContext } from "@lib/expressions/type-expr-context"
import { NodeMap } from "@lib/utils/node-map"
import { tf } from "@lib/utils/tf"
import { type TypeReferenceNode } from "@typescript/native/ast"
import {
    ZsProperty,
    ZsEnum,
    ZsExternalModule,
    ZsFunction,
    ZsGenericFunction,
    ZsGenericTypeAlias,
    ZsIf,
    ZsKeyof,
    ZsLookup,
    ZsMapped,
    ZsMappedKeyRef,
    ZsThis,
    ZsTypeAlias,
    ZsTypeKind,
    ZsTypeVar,
    type ZsReferableTypeLike,
    ZsFile
} from "@zenesis/schema"
import { z } from "zod"

const missing = jest.fn<(schema: ZsReferableTypeLike) => TypeReferenceNode>()
let context: TypeExprContext

function reference(name: string) {
    return tf.createTypeReferenceNode(tf.createIdentifier(name))
}

// Shared fixtures. Every test gets a fresh context and mock in beforeEach, so these
// declarations and reference nodes carry no state between tests.
const value = ZsTypeAlias.create(() => z.string()).Declare("Value", testOwner)
const key = ZsTypeAlias.create(() => z.string()).Declare("Key", testOwner)
const model = ZsTypeAlias.create(() => z.object({ name: z.string() })).Declare("Model", testOwner)
const container = testWorld().external("external").import("Container")

// What the context emits for the declarations above; these names are what toBeTs sees.
const resolved = reference("Resolved")
const resolvedKey = reference("ResolvedKey")
const resolvedModel = reference("ResolvedModel")

beforeEach(() => {
    missing.mockReset()
    context = new TypeExprContext(NodeMap.create(missing))
})

it.each([
    {
        name: "aliases",
        schema: value
    },
    {
        name: "enums",
        schema: ZsEnum.create({ First: "first" }).Declare("Choice", testOwner)
    },
    {
        name: "external imports",
        schema: testWorld().external("library").import("Value")
    },
    {
        name: "type arguments",
        schema: ZsTypeVar.create("T").arg
    },
    {
        name: "mapped keys",
        schema: ZsMappedKeyRef.create("K", z.string())
    }
])("resolves and caches references for $name", ({ schema }) => {
    missing.mockImplementation(() => {
        debugger
        return resolved
    })

    expect(context.recurse(schema)).toBe(resolved)
    expect(context.get(schema)).toBe(resolved)
    expect(missing).toHaveBeenCalledTimes(1)
    expect(missing).toHaveBeenCalledWith(schema)
})

it("reuses declaration references for metadata clones during recursion", () => {
    const clone = value.meta({ title: "Another use" })
    missing.mockReturnValue(resolved)

    const generated = context.recurse(z.union([value, z.array(clone)]))

    expect(generated).toBeTs("Resolved | Resolved[]")
    expect(generated.types[0]).toBe(resolved)
    expect(missing).toHaveBeenCalledTimes(1)
    expect(missing).toHaveBeenCalledWith(value)
})

it("uses explicit bindings and replacement reference maps", () => {
    const original = reference("Original")
    const replacement = reference("Replacement")
    const bound = context.set(value, original)
    const recreated = bound.create(NodeMap.create(missing).set(value, replacement))

    expect(bound.recurse(z.array(value)).elementType).toBe(original)
    expect(recreated.recurse(z.array(value)).elementType).toBe(replacement)
    expect(missing).not.toHaveBeenCalled()
})

it("resolves generic instantiations with scoped arguments without mutating the target reference", () => {
    const f = ZsFile.create(function* () {
        const x = this.forall("T", "U").typeAlias(({ vars, self }) => z.tuple([vars.T, vars.U]))
    })
    const first = ZsTypeVar.create("T")
    const second = ZsTypeVar.create("U")
    const generic = ZsGenericTypeAlias.create([first, second], () =>
        z.tuple([first.arg, second.arg])
    ).Declare("Pair", testOwner)
    const variable = ZsTypeVar.create("V")
    const target = reference("RenamedPair")
    const scoped = context.set(generic, target).withTypeVars([variable])
    const instance = generic.make(z.array(variable.arg), z.number())

    const generated = scoped.recurse(instance.meta({ title: "Pair" }))
    const another = scoped.recurse(generic.make(z.string(), z.boolean()))

    expect(generated).toBeTs("RenamedPair<V[], number>")
    expect(another).toBeTs("RenamedPair<string, boolean>")
    expect(generated.typeName).toBe(target.typeName)
    expect(target.typeArguments).toBeUndefined()
    expect(missing).not.toHaveBeenCalled()
})

it("recursively resolves nested foreign instantiations and caches only their declarations", () => {
    const importedReference = reference("ImportedContainer")
    missing.mockImplementation(node => {
        if (node.id === container.id) {
            return importedReference
        }
        if (node.id === value.id) {
            return resolved
        }
        throw new Error("Unexpected declaration reference")
    })
    const instance = container.make(container.make(value), z.array(value))

    const generated = context.recurse(instance)
    context.recurse(instance.meta({ title: "Container" }))

    expect(generated).toBeTs("ImportedContainer<ImportedContainer<Resolved>, Resolved[]>")
    expect(generated.typeName).toBe(importedReference.typeName)
    expect(missing).toHaveBeenCalledTimes(2)
    expect(missing).toHaveBeenNthCalledWith(1, container)
    expect(missing).toHaveBeenNthCalledWith(2, value)
})

it("propagates failures while resolving instantiation arguments", () => {
    const scoped = context.set(container, reference("Container"))

    expect(() => scoped.recurse(container.make(z.custom()))).toThrow(
        "Node type not handled: custom"
    )
    expect(missing).not.toHaveBeenCalled()
})

it("shares type-variable bindings with newly created member contexts", () => {
    const variable = ZsTypeVar.create("T")
    const scoped = context.withTypeVars([variable])
    const members = scoped.createMemberContext()

    const [property] = members.convert(ZsProperty.create(variable.arg).Declare("value", testOwner))

    expect(property.type).toBe(scoped.recurse(variable.arg))
    expect(property.type).toBeTs("T")
    expect(missing).not.toHaveBeenCalled()
})

it("converts shapes in order and shares references with function properties", () => {
    const scoped = context.set(value, resolved)

    const properties = scoped.convertZodShape({
        required: value,
        optional: value.optional().readonly(),
        callback: ZsFunction.create(value).returns(value)
    })

    expect(properties).toBeTss(
        [
            "required: Resolved",
            "readonly optional?: Resolved | undefined",
            "callback: (arg0: Resolved) => Resolved"
        ],
        "member"
    )
    expect(properties[0].type).toBe(resolved)
    expect(missing).not.toHaveBeenCalled()
})

it("recurses through both map arguments and nested ambient containers", () => {
    const scoped = context.set(key, resolvedKey).set(value, resolved)

    const generated = scoped.recurse(z.map(key, z.set(z.promise(value))))

    expect(generated).toBeTs("Map<ResolvedKey, Set<Promise<Resolved>>>")
    expect(missing).not.toHaveBeenCalled()
})

it("resolves tuple items, union branches, and array-valued rest elements", () => {
    const scoped = context.set(value, resolved)

    const generated = scoped.recurse(
        z.tuple([value.optional(), z.union([value, ZsThis.create()])]).rest(z.array(value))
    )

    expect(generated).toBeTs("[Resolved?, Resolved | this, ...Resolved[][]]")
    expect(missing).not.toHaveBeenCalled()
})

it("passes through stacked default, prefault, and catch wrappers", () => {
    const scoped = context.set(value, resolved)
    const wrapped = value.default("default").prefault("prefault").catch("catch")

    expect(scoped.recurse(wrapped)).toBe(resolved)
    expect(missing).not.toHaveBeenCalled()
})

it("resolves lazy schemas using the current reference bindings", () => {
    const scoped = context.set(value, resolved)
    const getter = jest.fn(() => value)
    const lazy = z.lazy(getter)
    getter.mockClear()

    expect(scoped.recurse(lazy)).toBe(resolved)
    expect(getter).toHaveBeenCalledTimes(1)
    expect(missing).not.toHaveBeenCalled()
})

it("binds generic variables before resolving dependent signatures", () => {
    const first = ZsTypeVar.create("T").extends(z.string())
    const second = ZsTypeVar.create("U").extends(first.arg).default(first.arg)
    const schema = ZsGenericFunction.create(
        [first, second],
        ZsFunction.create(first.arg).returns(z.array(second.arg))
    )

    const generated = context.recurse(schema)

    expect(generated).toBeTs("<T extends string, U extends T = T>(arg0: T) => U[]")
    expect(missing).not.toHaveBeenCalled()
})

it("keeps outer mapped keys available in nested mapped values", () => {
    const schema = ZsMapped.create("Outer")
        .in(z.enum(["a", "b"]))
        .to(outer =>
            ZsMapped.create("Inner")
                .in(z.enum(["x", "y"]))
                .to(inner => z.tuple([outer, inner]))
        )

    const generated = context.recurse(schema)

    expect(generated).toBeTs(`{
        [Outer in "a" | "b"]: {
            [Inner in "x" | "y"]: [Outer, Inner]
        }
    }`)
    expect(missing).not.toHaveBeenCalled()
})

it("resolves all conditional branches within the current variable bindings", () => {
    const variable = ZsTypeVar.create("T")
    const schema = ZsIf.create(variable.arg)
        .extends(() => z.string())
        .true(() => z.array(variable.arg))
        .false(z.number())

    const generated = context.withTypeVars([variable]).recurse(schema)

    expect(generated).toBeTs("T extends string ? T[] : number")
    expect(missing).not.toHaveBeenCalled()
})

it("resolves declaration targets in keyof and indexed access expressions", () => {
    const scoped = context.set(model, resolvedModel)

    const keyof = scoped.recurse(ZsKeyof.create(model))
    const lookup = scoped.recurse(ZsLookup.create(model, z.literal("name")))

    expect(keyof).toBeTs("keyof ResolvedModel")
    expect(lookup).toBeTs(`ResolvedModel["name"]`)
    expect(missing).not.toHaveBeenCalled()
})

it.each([
    ["a plain schema", z.string().nonoptional(), "Exclude<string, undefined>"],
    [
        "an optional schema",
        z.string().optional().nonoptional(),
        "Exclude<string | undefined, undefined>"
    ],
    [
        "an optional union containing undefined",
        z.union([z.string(), z.undefined()]).optional().nonoptional(),
        "Exclude<(string | undefined) | undefined, undefined>"
    ],
    ["a declaration reference", model.nonoptional(), "Exclude<ResolvedModel, undefined>"]
] as const)("wraps nonoptional %s in Exclude without simplifying", (_, schema, expected) => {
    expect(context.set(model, resolvedModel).recurse(schema)).toBeTs(expected)
})

it.each([
    [
        "nonoptional(optional(T))",
        z.string().optional().nonoptional(),
        "{ a: Exclude<string | undefined, undefined> }"
    ],
    [
        "optional(nonoptional(T))",
        z.string().nonoptional().optional(),
        "{ a?: Exclude<string, undefined> | undefined }"
    ],
    [
        "readonly(nonoptional(optional(T)))",
        z.string().optional().nonoptional().readonly(),
        "{ readonly a: Exclude<string | undefined, undefined> }"
    ]
] as const)(
    "emits %s object properties with the matching optional modifier",
    (_, schema, expected) => {
        expect(context.recurse(z.object({ a: schema }))).toBeTs(expected)
    }
)

it("propagates reference resolution failures from nested expressions", () => {
    const error = new Error("Cannot resolve Value")
    missing.mockImplementation(() => {
        throw error
    })

    expect(() => context.recurse(z.array(value))).toThrow(error)
    expect(missing).toHaveBeenCalledWith(value)
})
