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

it("uses zs-prefixed snake_case values for every custom type kind", () => {
    expect(ZsTypeKind).toEqual({
        ZsInstantiation: "zs_instantiation",
        ZsLookup: "zs_lookup",
        ZsClass: "zs_class",
        ZsInterface: "zs_interface",
        TypeAlias: "zs_type_alias",
        ZsFunction: "zs_function",
        ZsIf: "zs_if",
        ZsTypeArg: "zs_type_arg",
        ZsMapped: "zs_mapped",
        ZsMappingKeyRef: "zs_mapping_key_ref",
        ZsKeyof: "zs_keyof",
        ZsEnum: "zs_enum",
        ZsAstExpr: "zs_ast_expr",
        ZsExternalImport: "zs_external_import",
        ZsGenericFunction: "zs_generic_function",
        ZsThis: "zs_this",
        ZsInferredTypeRef: "zs_inferred_type_ref"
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
    expect(getZsType({ def: { zsType: "zs_lookup" } })).toBe("zs_lookup")
})
