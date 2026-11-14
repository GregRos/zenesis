import { core } from "zod"

export enum ZsTypeKind {
    ZsLookup = "zs-lookup",
    ZsClass = "zs-class",
    ZsInstantiation = "zs-instantiation",
    ZsInterface = "zs-interface",
    TypeAlias = "zs-type-alias",
    ZsFunction = "zs-function",
    ZsIf = "zs-if",
    ZsTypeArg = "zs-type-arg",
    ZsMapped = "zs-mapped",
    ZsMappingKeyRef = "zs-mapping-key-ref",
    ZsKeyof = "zs-keyof",
    ZsEnum = "zs-enum",
    ZsAstExpr = "zs-ast-expr",
    ZsExternalImport = "zs-external-import",
    ZsGenericFunction = "zs-generic-function",
    ZsThis = "zs-this",
    ZsInferredTypeRef = "zs-inferred-type-ref"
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
    File = "zs-file",
    Namespace = "zs-namespace",
    External = "zs-external"
}
