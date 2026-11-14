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
    ThisTypeNode,
    TupleTypeNode,
    TypeLiteralNode,
    TypeNode,
    TypeOperatorNode,
    TypeReferenceNode,
    UnionTypeNode
} from "@typescript/native/ast"

import { AnyTypeKind, SchemaOf } from "@zenesis/schema"
export type JsDocHandler = (node: JSDoc) => void
export type MissingDeclHandler = (node: SchemaOf) => TypeReferenceNode

export abstract class ZsTsTable {
    [AnyTypeKind.ZsGenericFunction]!: FunctionTypeNode;
    [AnyTypeKind.ZsThis]!: ThisTypeNode;
    [AnyTypeKind.ZodTransform]!: never;
    [AnyTypeKind.ZodPipeline]!: never;
    [AnyTypeKind.ZodEnum]!: UnionTypeNode;
    [AnyTypeKind.ZsEnum]!: TypeReferenceNode;
    [AnyTypeKind.ZsClass]!: TypeReferenceNode;
    [AnyTypeKind.ZsInterface]!: TypeReferenceNode;
    [AnyTypeKind.ZsTypeArg]!: TypeReferenceNode;
    [AnyTypeKind.ZsMappingKeyRef]!: TypeReferenceNode;
    [AnyTypeKind.TypeAlias]!: TypeReferenceNode;
    [AnyTypeKind.ZsExternalImport]!: TypeReferenceNode;
    [AnyTypeKind.ZsInstantiation]!: TypeReferenceNode;
    [AnyTypeKind.ZodDate]!: TypeReferenceNode;
    [AnyTypeKind.ZodPromise]!: TypeReferenceNode;
    [AnyTypeKind.ZodReadonly]!: TypeReferenceNode;
    [AnyTypeKind.ZodMap]!: TypeReferenceNode;
    [AnyTypeKind.ZodSet]!: TypeReferenceNode;
    [AnyTypeKind.ZodRecord]!: TypeReferenceNode;
    [AnyTypeKind.ZodLiteral]!: TypeNode;
    [AnyTypeKind.ZodNull]!: LiteralTypeNode;
    [AnyTypeKind.ZodNaN]!: LiteralTypeNode;
    [AnyTypeKind.ZodUndefined]!: KeywordTypeNode;
    [AnyTypeKind.ZodBoolean]!: KeywordTypeNode;
    [AnyTypeKind.ZodString]!: KeywordTypeNode;
    [AnyTypeKind.ZodNumber]!: KeywordTypeNode;
    [AnyTypeKind.ZodBigInt]!: KeywordTypeNode;
    [AnyTypeKind.ZodAny]!: KeywordTypeNode;
    [AnyTypeKind.ZodUnknown]!: KeywordTypeNode;
    [AnyTypeKind.ZodNever]!: KeywordTypeNode;
    [AnyTypeKind.ZodVoid]!: KeywordTypeNode;
    [AnyTypeKind.ZodSymbol]!: KeywordTypeNode;
    [AnyTypeKind.ZodLazy]!: TypeNode;
    [AnyTypeKind.ZodCatch]!: TypeNode;
    [AnyTypeKind.ZodDefault]!: TypeNode;
    [AnyTypeKind.ZodPrefault]!: TypeNode;
    [AnyTypeKind.ZodNonOptional]!: TypeNode;
    [AnyTypeKind.ZodExactOptional]!: UnionTypeNode;
    [AnyTypeKind.ZodOptional]!: UnionTypeNode;
    [AnyTypeKind.ZodUnion]!: UnionTypeNode;
    [AnyTypeKind.ZodNullable]!: UnionTypeNode;
    [AnyTypeKind.ZsFunction]!: FunctionTypeNode;
    [AnyTypeKind.ZodFunction]!: FunctionTypeNode;
    [AnyTypeKind.ZsMapped]!: MappedTypeNode;
    [AnyTypeKind.ZsKeyof]!: TypeOperatorNode;
    [AnyTypeKind.ZsIf]!: ConditionalTypeNode;
    [AnyTypeKind.ZsLookup]!: IndexedAccessTypeNode;
    [AnyTypeKind.ZodObject]!: TypeLiteralNode;
    [AnyTypeKind.ZodTuple]!: TupleTypeNode;
    [AnyTypeKind.ZodIntersection]!: IntersectionTypeNode;
    [AnyTypeKind.ZodArray]!: ArrayTypeNode
}
