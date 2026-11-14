import {
    ZsAstExpr,
    ZsExternalModule,
    ZsFunction,
    ZsGenericFunction,
    ZsIf,
    ZsKeyof,
    ZsLookup,
    ZsMapped,
    ZsMappedKeyRef,
    ZsThis,
    ZsTypeAlias,
    ZsTypeKind,
    ZsTypeVar,
    ZsEnum,
    getZsType
} from "@lib"
import { ModuleScopedFactory } from "@lib/containers/module-builder"
import type { TypeNode } from "@typescript/native/ast"
import { z } from "zod"

it("uses zs-prefixed kebab-case values for every custom type kind", () => {
    expect(ZsTypeKind).toEqual({
        ZsInstantiation: "zs-instantiation",
        ZsLookup: "zs-lookup",
        ZsClass: "zs-class",
        ZsInterface: "zs-interface",
        TypeAlias: "zs-type-alias",
        ZsFunction: "zs-function",
        ZsIf: "zs-if",
        ZsTypeArg: "zs-type-arg",
        ZsMapped: "zs-mapped",
        ZsMappingKeyRef: "zs-mapping-key-ref",
        ZsKeyof: "zs-keyof",
        ZsEnum: "zs-enum",
        ZsAstExpr: "zs-ast-expr",
        ZsExternalImport: "zs-external-import",
        ZsGenericFunction: "zs-generic-function",
        ZsThis: "zs-this",
        ZsInferredTypeRef: "zs-inferred-type-ref"
    })
    expect(new Set(Object.values(ZsTypeKind)).size).toBe(
        Object.values(ZsTypeKind).length
    )
})

it("stores native custom types and Zenesis discriminators across definitions and clones", () => {
    const factory = new ModuleScopedFactory()
    const variable = ZsTypeVar.create("T")
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const object = z.object({ name: z.string() })
    const cases = [
        [ZsTypeAlias.create("Text", () => z.string()), ZsTypeKind.TypeAlias],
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
        [
            ZsIf.create(z.string())
                .extends(() => z.string())
                .true(() => z.boolean())
                .false(z.number()),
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
            ZsExternalModule.create("external").import("Entity"),
            ZsTypeKind.ZsExternalImport
        ],
        [ZsAstExpr.create({} as TypeNode, z.string()), ZsTypeKind.ZsAstExpr],
        [ZsThis.create(), ZsTypeKind.ZsThis]
    ] as const

    for (const [schema, kind] of cases) {
        expect(getZsType(schema)).toBe(kind)
        expect(schema.def.zsType).toBe(kind)
        expect(schema.type).toBe("custom")
        expect(schema.def.type).toBe("custom")
        expect(schema._zod.def).toBe(schema.def)
        expect(schema.def).not.toHaveProperty("typeName")
        expect(schema.clone().def.zsType).toBe(kind)
        expect(schema.clone().def.type).toBe("custom")
    }

    expect(getZsType(z.string())).toBe("string")
    expect(getZsType({ def: { zsType: "zs-lookup" } })).toBe("zs-lookup")
})
