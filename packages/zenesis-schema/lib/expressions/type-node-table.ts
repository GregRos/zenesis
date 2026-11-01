import { z } from "zod"
import { ZsExternalImport } from "../containers/foreign-import"
import { AnyTypeKind, ZsTypeKind } from "../core/type-kind"
import { SchemaOf } from "../core/types"
import { ZsTypeAlias } from "../declarations/alias"
import { ZsClass } from "../declarations/classlike/class"
import { ZsInterface } from "../declarations/classlike/interface"
import { ZsEnum } from "../declarations/enum"
import { ZsTypeArg } from "../generics/type-arg"
import { ZsAstExpr } from "./ast-expr"
import { ZsFunction } from "./function"
import { ZsGenericFunction } from "./generic-function"
import { ZsIf } from "./if"
import { ZsKeyof } from "./keyof"
import { ZsLookup } from "./lookup"
import { ZsMappedKeyRef } from "./map-arg"
import { ZsMapped } from "./mapped"
import { ZsThis } from "./this"

/**
 * This is a table of all the first party schemas. It makes various types
 * aware of all schemas using their preferred types.
 *
 * You will never need to make instances of this class.
 */
export abstract class ZodTypeNodeTable {
    [AnyTypeKind.ZodTransform]!: z.ZodTransform;
    [AnyTypeKind.ZodPipeline]!: z.ZodPipe<z.ZodType, z.ZodType>;
    [AnyTypeKind.ZodEnum]!: z.ZodEnum;
    [AnyTypeKind.ZodDate]!: z.ZodDate;
    [AnyTypeKind.ZodPromise]!: z.ZodPromise<SchemaOf>;
    [AnyTypeKind.ZodReadonly]!: z.ZodReadonly<SchemaOf>;
    [AnyTypeKind.ZodMap]!: z.ZodMap<SchemaOf, SchemaOf>;
    [AnyTypeKind.ZodSet]!: z.ZodSet<SchemaOf>;
    [AnyTypeKind.ZodRecord]!: z.ZodRecord<z.ZodType<PropertyKey>, SchemaOf>;
    [AnyTypeKind.ZodLiteral]!: z.ZodLiteral;
    [AnyTypeKind.ZodNull]!: z.ZodNull;
    [AnyTypeKind.ZodNaN]!: z.ZodNaN;
    [AnyTypeKind.ZodUndefined]!: z.ZodUndefined;
    [AnyTypeKind.ZodBoolean]!: z.ZodBoolean;
    [AnyTypeKind.ZodString]!: z.ZodString;
    [AnyTypeKind.ZodNumber]!: z.ZodNumber;
    [AnyTypeKind.ZodBigInt]!: z.ZodBigInt;
    [AnyTypeKind.ZodAny]!: z.ZodAny;
    [AnyTypeKind.ZodUnknown]!: z.ZodUnknown;
    [AnyTypeKind.ZodNever]!: z.ZodNever;
    [AnyTypeKind.ZodVoid]!: z.ZodVoid;
    [AnyTypeKind.ZodSymbol]!: z.ZodSymbol;
    [AnyTypeKind.ZodLazy]!: z.ZodLazy<SchemaOf>;
    [AnyTypeKind.ZodCatch]!: z.ZodCatch<SchemaOf>;
    [AnyTypeKind.ZodDefault]!: z.ZodDefault<SchemaOf>;
    [AnyTypeKind.ZodPrefault]!: z.ZodPrefault<SchemaOf>;
    [AnyTypeKind.ZodNonOptional]!: z.ZodNonOptional<SchemaOf>;
    [AnyTypeKind.ZodExactOptional]!: z.ZodExactOptional<SchemaOf>;
    [AnyTypeKind.ZodOptional]!: z.ZodOptional<SchemaOf>;
    [AnyTypeKind.ZodUnion]!: z.ZodUnion<SchemaOf[]>;
    [AnyTypeKind.ZodNullable]!: z.ZodNullable<SchemaOf>;
    [AnyTypeKind.ZodFunction]!: z.ZodFunction<
        z.ZodTuple<z.ZodType[], z.ZodType | null>,
        z.ZodType
    >;
    [AnyTypeKind.ZodObject]!: z.ZodObject<Record<string, SchemaOf>>;
    [AnyTypeKind.ZodTuple]!: z.ZodTuple<z.ZodType[], z.ZodType | null>;
    [AnyTypeKind.ZodIntersection]!: z.ZodIntersection<SchemaOf, SchemaOf>;
    [AnyTypeKind.ZodArray]!: z.ZodArray<SchemaOf>
}

export abstract class ZsTypeNodeTable extends ZodTypeNodeTable {
    [ZsTypeKind.ZsEnum]!: ZsEnum;
    [ZsTypeKind.ZsExternalImport]!: ZsExternalImport;
    [ZsTypeKind.ZsThis]!: ZsThis;

    [ZsTypeKind.ZsClass]!: ZsClass;
    [ZsTypeKind.ZsInterface]!: ZsInterface;
    [ZsTypeKind.ZsTypeAlias]!: ZsTypeAlias;
    [ZsTypeKind.ZsGenericFunction]!: ZsGenericFunction;
    [ZsTypeKind.ZsTypeArg]!: ZsTypeArg;
    [ZsTypeKind.ZsMappingKeyRef]!: ZsMappedKeyRef;
    [ZsTypeKind.ZsAstExpr]!: ZsAstExpr;

    [ZsTypeKind.ZsFunction]!: ZsFunction;
    [ZsTypeKind.ZsMapped]!: ZsMapped;
    [ZsTypeKind.ZsKeyof]!: ZsKeyof;
    [ZsTypeKind.ZsIf]!: ZsIf;
    [ZsTypeKind.ZsLookup]!: ZsLookup
}
