import {
    ArrayTypeNode,
    ConditionalTypeNode,
    FunctionTypeNode,
    IndexedAccessTypeNode,
    IntersectionTypeNode,
    JSDoc,
    KeywordTypeNode,
    LiteralTypeNode,
    MappedTypeNode,
    TemplateLiteralTypeNode,
    ThisTypeNode,
    TupleTypeNode,
    TypeLiteralNode,
    TypeNode,
    TypeOperatorNode,
    TypeReferenceNode,
    UnionTypeNode
} from "@typescript/native/ast"

import { ZodTypeKind, ZsTypeKind, ZsDeclKind, $ZsMonoLike } from "@zenesis/schema"
export type JsDocHandler = (node: JSDoc) => void
export type MissingDeclHandler = (node: $ZsMonoLike) => TypeReferenceNode

export abstract class ZodTsTable {
    [ZodTypeKind.ZodTransform]!: never;
    [ZodTypeKind.ZodPipeline]!: never;
    [ZodTypeKind.ZodEnum]!: UnionTypeNode;
    [ZodTypeKind.ZodDate]!: TypeReferenceNode;
    [ZodTypeKind.ZodPromise]!: TypeReferenceNode;
    [ZodTypeKind.ZodReadonly]!: TypeReferenceNode;
    [ZodTypeKind.ZodMap]!: TypeReferenceNode;
    [ZodTypeKind.ZodSet]!: TypeReferenceNode;
    [ZodTypeKind.ZodRecord]!: TypeReferenceNode;
    [ZodTypeKind.ZodLiteral]!: TypeNode;
    [ZodTypeKind.ZodTemplateLiteral]!: TemplateLiteralTypeNode | LiteralTypeNode;
    [ZodTypeKind.ZodNull]!: LiteralTypeNode;
    [ZodTypeKind.ZodNaN]!: LiteralTypeNode;
    [ZodTypeKind.ZodUndefined]!: KeywordTypeNode;
    [ZodTypeKind.ZodBoolean]!: KeywordTypeNode;
    [ZodTypeKind.ZodString]!: KeywordTypeNode;
    [ZodTypeKind.ZodNumber]!: KeywordTypeNode;
    [ZodTypeKind.ZodBigInt]!: KeywordTypeNode;
    [ZodTypeKind.ZodAny]!: KeywordTypeNode;
    [ZodTypeKind.ZodUnknown]!: KeywordTypeNode;
    [ZodTypeKind.ZodNever]!: KeywordTypeNode;
    [ZodTypeKind.ZodVoid]!: KeywordTypeNode;
    [ZodTypeKind.ZodSymbol]!: KeywordTypeNode;
    [ZodTypeKind.ZodLazy]!: TypeNode;
    [ZodTypeKind.ZodCatch]!: TypeNode;
    [ZodTypeKind.ZodDefault]!: TypeNode;
    [ZodTypeKind.ZodPrefault]!: TypeNode;
    [ZodTypeKind.ZodNonOptional]!: TypeReferenceNode;
    [ZodTypeKind.ZodExactOptional]!: UnionTypeNode;
    [ZodTypeKind.ZodOptional]!: UnionTypeNode;
    [ZodTypeKind.ZodUnion]!: UnionTypeNode;
    [ZodTypeKind.ZodNullable]!: UnionTypeNode;
    [ZodTypeKind.ZodFunction]!: FunctionTypeNode;
    [ZodTypeKind.ZodObject]!: TypeLiteralNode | IntersectionTypeNode;
    [ZodTypeKind.ZodTuple]!: TupleTypeNode;
    [ZodTypeKind.ZodIntersection]!: IntersectionTypeNode;
    [ZodTypeKind.ZodArray]!: ArrayTypeNode
}

export abstract class ZsTsTable {
    [ZsDeclKind.Class]!: TypeReferenceNode;
    [ZsDeclKind.Interface]!: TypeReferenceNode;
    [ZsDeclKind.Enum]!: TypeReferenceNode;
    [ZsDeclKind.TypeAlias]!: TypeReferenceNode;
    [ZsDeclKind.GenericClass]!: TypeReferenceNode;
    [ZsDeclKind.GenericInterface]!: TypeReferenceNode;
    [ZsDeclKind.GenericTypeAlias]!: TypeReferenceNode;
    [ZsDeclKind.Value]!: TypeReferenceNode;
    [ZsDeclKind.ExternalImport]!: TypeReferenceNode;
    [ZsDeclKind.TypeArg]!: TypeReferenceNode;

    [ZsTypeKind.ZsGenericFunction]!: FunctionTypeNode;
    [ZsTypeKind.ZsThis]!: ThisTypeNode;
    [ZsTypeKind.ZsMappingKeyRef]!: TypeReferenceNode;
    [ZsTypeKind.ZsInstantiation]!: TypeReferenceNode;
    [ZsTypeKind.ZsFunction]!: FunctionTypeNode;
    [ZsTypeKind.ZsMapped]!: MappedTypeNode;
    [ZsTypeKind.ZsKeyof]!: TypeOperatorNode;
    [ZsTypeKind.ZsIf]!: ConditionalTypeNode;
    [ZsTypeKind.ZsLookup]!: IndexedAccessTypeNode;
    [ZsTypeKind.ZsAmbient]!: TypeReferenceNode
}
