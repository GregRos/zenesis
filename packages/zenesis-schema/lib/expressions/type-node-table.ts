import { z } from "zod"
import { ZsExternalImport } from "../containers/foreign-import.js"
import { ZodTypeKind, ZsTypeKind } from "../core/type-kind.js"
import type { ZsMonoLike } from "../core/mono-type.js"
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
    [ZodTypeKind.ZodTransform]!: z.ZodTransform;
    [ZodTypeKind.ZodPipeline]!: z.ZodPipe<z.ZodType, z.ZodType>;
    [ZodTypeKind.ZodEnum]!: z.ZodEnum;
    [ZodTypeKind.ZodDate]!: z.ZodDate;
    [ZodTypeKind.ZodPromise]!: z.ZodPromise<ZsMonoLike>;
    [ZodTypeKind.ZodReadonly]!: z.ZodReadonly<ZsMonoLike>;
    [ZodTypeKind.ZodMap]!: z.ZodMap<ZsMonoLike, ZsMonoLike>;
    [ZodTypeKind.ZodSet]!: z.ZodSet<ZsMonoLike>;
    [ZodTypeKind.ZodRecord]!: z.ZodRecord<z.ZodType<PropertyKey>, ZsMonoLike>;
    [ZodTypeKind.ZodLiteral]!: z.ZodLiteral;
    [ZodTypeKind.ZodNull]!: z.ZodNull;
    [ZodTypeKind.ZodNaN]!: z.ZodNaN;
    [ZodTypeKind.ZodUndefined]!: z.ZodUndefined;
    [ZodTypeKind.ZodBoolean]!: z.ZodBoolean;
    [ZodTypeKind.ZodString]!: z.ZodString;
    [ZodTypeKind.ZodNumber]!: z.ZodNumber;
    [ZodTypeKind.ZodBigInt]!: z.ZodBigInt;
    [ZodTypeKind.ZodAny]!: z.ZodAny;
    [ZodTypeKind.ZodUnknown]!: z.ZodUnknown;
    [ZodTypeKind.ZodNever]!: z.ZodNever;
    [ZodTypeKind.ZodVoid]!: z.ZodVoid;
    [ZodTypeKind.ZodSymbol]!: z.ZodSymbol;
    [ZodTypeKind.ZodLazy]!: z.ZodLazy<ZsMonoLike>;
    [ZodTypeKind.ZodCatch]!: z.ZodCatch<ZsMonoLike>;
    [ZodTypeKind.ZodDefault]!: z.ZodDefault<ZsMonoLike>;
    [ZodTypeKind.ZodPrefault]!: z.ZodPrefault<ZsMonoLike>;
    [ZodTypeKind.ZodNonOptional]!: z.ZodNonOptional<ZsMonoLike>;
    [ZodTypeKind.ZodExactOptional]!: z.ZodExactOptional<ZsMonoLike>;
    [ZodTypeKind.ZodOptional]!: z.ZodOptional<ZsMonoLike>;
    [ZodTypeKind.ZodUnion]!: z.ZodUnion<ZsMonoLike[]>;
    [ZodTypeKind.ZodNullable]!: z.ZodNullable<ZsMonoLike>;
    [ZodTypeKind.ZodFunction]!: z.ZodFunction<
        z.ZodTuple<z.ZodType[], z.ZodType | null>,
        z.ZodType
    >;
    [ZodTypeKind.ZodObject]!: z.ZodObject<Record<string, ZsMonoLike>>;
    [ZodTypeKind.ZodTuple]!: z.ZodTuple<z.ZodType[], z.ZodType | null>;
    [ZodTypeKind.ZodIntersection]!: z.ZodIntersection<ZsMonoLike, ZsMonoLike>;
    [ZodTypeKind.ZodArray]!: z.ZodArray<ZsMonoLike>
}

export abstract class ZsTypeNodeTable {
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
