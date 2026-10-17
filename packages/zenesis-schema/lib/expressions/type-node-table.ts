import { z } from "zod"
import { ZsForeignImport } from "../containers/foreign-import"
import { AnyTypeKind, ZsTypeKind } from "../core/type-kind"
import { ZodKindedAny } from "../core/types"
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
    [AnyTypeKind.ZodPromise]!: z.ZodPromise<ZodKindedAny>;
    [AnyTypeKind.ZodReadonly]!: z.ZodReadonly<ZodKindedAny>;
    [AnyTypeKind.ZodMap]!: z.ZodMap<ZodKindedAny, ZodKindedAny>;
    [AnyTypeKind.ZodSet]!: z.ZodSet<ZodKindedAny>;
    [AnyTypeKind.ZodRecord]!: z.ZodRecord<z.ZodType<PropertyKey>, ZodKindedAny>;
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
    [AnyTypeKind.ZodLazy]!: z.ZodLazy<ZodKindedAny>;
    [AnyTypeKind.ZodCatch]!: z.ZodCatch<ZodKindedAny>;
    [AnyTypeKind.ZodDefault]!: z.ZodDefault<ZodKindedAny>;
    [AnyTypeKind.ZodPrefault]!: z.ZodPrefault<ZodKindedAny>;
    [AnyTypeKind.ZodNonOptional]!: z.ZodNonOptional<ZodKindedAny>;
    [AnyTypeKind.ZodExactOptional]!: z.ZodExactOptional<ZodKindedAny>;
    [AnyTypeKind.ZodOptional]!: z.ZodOptional<ZodKindedAny>;
    [AnyTypeKind.ZodUnion]!: z.ZodUnion<ZodKindedAny[]>;
    [AnyTypeKind.ZodNullable]!: z.ZodNullable<ZodKindedAny>;
    [AnyTypeKind.ZodFunction]!: z.ZodFunction<
        z.ZodTuple<z.ZodType[], z.ZodType | null>,
        z.ZodType
    >;
    [AnyTypeKind.ZodObject]!: z.ZodObject<Record<string, ZodKindedAny>>;
    [AnyTypeKind.ZodTuple]!: z.ZodTuple<z.ZodType[], z.ZodType | null>;
    [AnyTypeKind.ZodIntersection]!: z.ZodIntersection<
        ZodKindedAny,
        ZodKindedAny
    >;
    [AnyTypeKind.ZodArray]!: z.ZodArray<ZodKindedAny>
}

export abstract class ZsTypeNodeTable extends ZodTypeNodeTable {
    [ZsTypeKind.ZsEnum]!: ZsEnum;
    [ZsTypeKind.ZsForeignImport]!: ZsForeignImport;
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
