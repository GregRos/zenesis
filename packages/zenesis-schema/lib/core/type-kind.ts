import { core } from "zod"

export enum ZsTypeKind {
    ZsLookup = "zs_lookup",
    ZsClass = "zs_class",
    ZsInstantiation = "zs_instantiation",
    ZsInterface = "zs_interface",
    TypeAlias = "zs_type_alias",
    ZsFunction = "zs_function",
    ZsIf = "zs_if",
    ZsTypeArg = "zs_type_arg",
    ZsMapped = "zs_mapped",
    ZsMappingKeyRef = "zs_mapping_key_ref",
    ZsKeyof = "zs_keyof",
    ZsEnum = "zs_enum",
    ZsAstExpr = "zs_ast_expr",
    ZsExternalImport = "zs_external_import",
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
export enum ZsModuleKind {
    File = "zs_file",
    Namespace = "zs_namespace",
    External = "zs_external"
}
