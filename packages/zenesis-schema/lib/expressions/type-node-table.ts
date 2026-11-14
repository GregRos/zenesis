import { z } from "zod"
import { ZsExternalImport } from "../containers/foreign-import.js"
import { AnyTypeKind, ZsTypeKind } from "../core/type-kind.js"
import { SchemaOf } from "../core/types.js"
import { ZsTypeAlias } from "../declarations/alias.js"
import { ZsClass } from "../declarations/classlike/class.js"
import { ZsInterface } from "../declarations/classlike/interface.js"
import { ZsEnum } from "../declarations/enum.js"
import { ZsTypeArg } from "../generics/type-arg.js"
import { ZsInstantiation } from "../generics/instantiation.js"
import { ZsAstExpr } from "./ast-expr.js"
import { ZsFunction } from "./function.js"
import { ZsGenericFunction } from "./generic-function.js"
import { ZsIf } from "./if.js"
import { ZsKeyof } from "./keyof.js"
import { ZsLookup } from "./lookup.js"
import { ZsMappedKeyRef } from "./map-arg.js"
import { ZsMapped } from "./mapped.js"
import { ZsThis } from "./this.js"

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
    [ZsTypeKind.ZsInstantiation]!: ZsInstantiation;
    [ZsTypeKind.ZsThis]!: ZsThis;

    [ZsTypeKind.ZsClass]!: ZsClass;
    [ZsTypeKind.ZsInterface]!: ZsInterface;
    [ZsTypeKind.TypeAlias]!: ZsTypeAlias;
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
