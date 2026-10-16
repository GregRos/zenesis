import {
    ZsAstExpr,
    ZsForeignModule,
    ZsFunction,
    ZsGenericFunction,
    ZsIf,
    ZsKeyof,
    ZsLookup,
    ZsMapped,
    ZsMappedKeyRef,
    ZsOverloads,
    ZsThis,
    ZsTypeAlias,
    ZsTypeKind,
    ZsTypeVar,
    ZsEnum,
    getTypeKind
} from "@lib"
import { ModuleScopedFactory } from "@lib/containers/module-builder"
import type { TypeNode } from "typescript/ast"
import { z } from "zod"

it("uses zs-prefixed kebab-case values for every custom type kind", () => {
    expect(ZsTypeKind).toEqual({
        ZsLookup: "zs-lookup",
        ZsOverloads: "zs-overloads",
        ZsClass: "zs-class",
        ZsInterface: "zs-interface",
        ZsTypeAlias: "zs-type-alias",
        ZsFunction: "zs-function",
        ZsIf: "zs-if",
        ZsTypeArg: "zs-type-arg",
        ZsMapped: "zs-mapped",
        ZsMappingKeyRef: "zs-mapping-key-ref",
        ZsKeyof: "zs-keyof",
        ZsEnum: "zs-enum",
        ZsAstExpr: "zs-ast-expr",
        ZsForeignImport: "zs-foreign-import",
        ZsGenericFunction: "zs-generic-function",
        ZsThis: "zs-this",
        ZsInferredTypeRef: "zs-inferred-type-ref"
    })
    expect(new Set(Object.values(ZsTypeKind)).size).toBe(
        Object.values(ZsTypeKind).length
    )
})

it("stores the custom kind in type across schema definitions and clones", () => {
    const factory = new ModuleScopedFactory()
    const variable = ZsTypeVar.create("T")
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const object = z.object({ name: z.string() })
    const cases = [
        [ZsTypeAlias.create("Text", () => z.string()), ZsTypeKind.ZsTypeAlias],
        [
            factory.Class("Class", function* () {
                yield this.Property("name", z.string())
            }),
            ZsTypeKind.ZsClass
        ],
        [
            factory.Interface("Interface", function* () {
                yield this.Property("name", z.string())
            }),
            ZsTypeKind.ZsInterface
        ],
        [ZsEnum.create("Color", { Red: "red" }), ZsTypeKind.ZsEnum],
        [fn, ZsTypeKind.ZsFunction],
        [
            ZsGenericFunction.create([variable], fn),
            ZsTypeKind.ZsGenericFunction
        ],
        [ZsOverloads.create(() => [fn]), ZsTypeKind.ZsOverloads],
        [
            ZsIf.create(z.string())
                .extends(() => z.string())
                .then(() => z.boolean())
                .else(z.number()),
            ZsTypeKind.ZsIf
        ],
        [ZsKeyof.create(object), ZsTypeKind.ZsKeyof],
        [ZsLookup.create(object, z.literal("name")), ZsTypeKind.ZsLookup],
        [
            ZsMapped.create("K")
                .in(z.enum(["a", "b"]))
                .to(() => z.number()),
            ZsTypeKind.ZsMapped
        ],
        [
            ZsMappedKeyRef.create("K", z.enum(["a", "b"])),
            ZsTypeKind.ZsMappingKeyRef
        ],
        [variable.arg, ZsTypeKind.ZsTypeArg],
        [
            ZsForeignModule.create("external").import("Entity"),
            ZsTypeKind.ZsForeignImport
        ],
        [ZsAstExpr.create({} as TypeNode, z.string()), ZsTypeKind.ZsAstExpr],
        [ZsThis.create(), ZsTypeKind.ZsThis]
    ] as const

    for (const [schema, kind] of cases) {
        expect(getTypeKind(schema)).toBe(kind)
        expect(schema.def.type).toBe(kind)
        expect(schema.type).toBe(kind)
        expect(schema._zod.def).toBe(schema.def)
        expect(schema.def).not.toHaveProperty("typeName")
        expect(schema.clone().def.type).toBe(kind)
    }

    expect(getTypeKind(z.string())).toBe("string")
    expect(getTypeKind({ def: { type: "zs-lookup" } })).toBe("zs-lookup")
})
