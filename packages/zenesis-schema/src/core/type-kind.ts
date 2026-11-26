import { core } from "zod"

export enum ZsTypeKind {
    ZsInstantiation = "zs_instantiation",
    ZsLookup = "zs_lookup",
    ZsFunction = "zs_function",
    ZsIf = "zs_if",
    ZsMapped = "zs_mapped",
    ZsMappingKeyRef = "zs_mapping_key_ref",
    ZsKeyof = "zs_keyof",
    ZsAstExpr = "zs_ast_expr",
    ZsGenericFunction = "zs_generic_function",
    ZsThis = "zs_this",
    ZsInferredTypeRef = "zs_inferred_type_ref"
}

export enum ZodTypeKind {
    ZodTransform = "transform",
    ZodPipeline = "pipe",
    ZodEnum = "enum",
    ZodDate = "date",
    ZodPromise = "promise",
    ZodReadonly = "readonly",
    ZodMap = "map",
    ZodSet = "set",
    ZodRecord = "record",
    ZodLiteral = "literal",
    ZodNull = "null",
    ZodNaN = "nan",
    ZodUndefined = "undefined",
    ZodBoolean = "boolean",
    ZodString = "string",
    ZodNumber = "number",
    ZodBigInt = "bigint",
    ZodAny = "any",
    ZodUnknown = "unknown",
    ZodNever = "never",
    ZodVoid = "void",
    ZodSymbol = "symbol",
    ZodLazy = "lazy",
    ZodCatch = "catch",
    ZodDefault = "default",
    ZodOptional = "optional",
    ZodUnion = "union",
    ZodNullable = "nullable",
    ZodFunction = "function",
    ZodObject = "object",
    ZodTuple = "tuple",
    ZodIntersection = "intersection",
    ZodArray = "array",
    ZodPrefault = "prefault",
    ZodNonOptional = "nonoptional",
    ZodExactOptional = "exact_optional",
    ZodCustom = "custom",
    ZodTemplateLiteral = "template_literal",
    ZodFile = "file",
    ZodSuccess = "success"
}

export const AnyTypeKind = {
    ...ZodTypeKind,
    ...ZsTypeKind
} as const
export type AnyTypeKind = ZodTypeKind | ZsTypeKind

export type $ZsTypeOf<ZSchema extends { def: object }> = ZSchema extends {
    def: { zsType: infer Kind extends string }
}
    ? Kind
    : ZSchema extends { def: { type: infer Kind extends string } }
      ? Kind
      : never

export function getZsType<Schema extends { def: { zsType: string } | { type: string } }>(
    schema: Schema
): $ZsTypeOf<Schema> {
    const def: { zsType?: string; type?: string } = schema.def
    const kind = def.zsType ?? def.type
    if (kind === undefined) {
        throw new Error("Definition has no type discriminator")
    }
    return kind as $ZsTypeOf<Schema>
}
