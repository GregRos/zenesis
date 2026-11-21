import {
    ZsAstExpr,
    DeclarationFactory,
    REGISTER,
    ZsWorld,
    ZsFunction,
    ZsGenericFunction,
    ZsIf,
    ZsKeyof,
    ZsLookup,
    ZsMapped,
    ZsMappedKeyRef,
    ZsThis,
    ZsDeclKind,
    ZsTypeKind,
    ZsTypeVar,
    getZsType
} from "@lib"
import { jest } from "@jest/globals"
import type { TypeNode } from "@typescript/native/ast"
import { z } from "zod"

it("uses zs-prefixed snake_case values for every custom type kind", () => {
    expect(ZsTypeKind).toEqual({
        ZsInstantiation: "zs_instantiation",
        ZsLookup: "zs_lookup",
        ZsFunction: "zs_function",
        ZsIf: "zs_if",
        ZsMapped: "zs_mapped",
        ZsMappingKeyRef: "zs_mapping_key_ref",
        ZsKeyof: "zs_keyof",
        ZsAstExpr: "zs_ast_expr",
        ZsGenericFunction: "zs_generic_function",
        ZsThis: "zs_this",
        ZsInferredTypeRef: "zs_inferred_type_ref"
    })
    expect(new Set(Object.values(ZsTypeKind)).size).toBe(
        Object.values(ZsTypeKind).length
    )
})

it("stores native custom types and Zenesis discriminators across definitions and clones", () => {
    const factory = new DeclarationFactory({ [REGISTER]: jest.fn(() => "0") })
    const variable = ZsTypeVar.create("T")
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const object = z.object({ name: z.string() })
    const cases = [
        [factory.typeAlias(() => z.string()).Declare("Text"), ZsDeclKind.TypeAlias],
        [
            factory
                .class(function* () {
                    yield this.property(z.string()).Declare("name")
                })
                .Declare("Class"),
            ZsDeclKind.Class
        ],
        [
            factory
                .interface(function* () {
                    yield this.property(z.string()).Declare("name")
                })
                .Declare("Interface"),
            ZsDeclKind.Interface
        ],
        [factory.enum({ Red: "red" }).Declare("Color"), ZsDeclKind.Enum],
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
        [variable.arg, ZsDeclKind.TypeArg],
        [
            ZsWorld.create("root").externalModule().Declare("external").import("Entity"),
            ZsDeclKind.ExternalImport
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
