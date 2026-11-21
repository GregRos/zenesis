import { z } from "zod"
import { ZsDeclKind } from "../_new_2/declarations/kinds.js"
import { ZodTypeKind, ZsTypeKind } from "../core/type-kind.js"
import { ZsInstantiation } from "../generics/instantiation.js"
import { ZsExternalImport } from "../containers/foreign-import.js"
import { ZsTypeArg } from "../generics/type-arg.js"
import type { ZsMonoLike } from "../core/mono-type.js"
import { ZsTypeAlias } from "../declarations/alias.js"
import { ZsClass } from "../declarations/classlike/class.js"
import { ZsInterface } from "../declarations/classlike/interface.js"
import { ZsEnum } from "../declarations/enum.js"
import { ZsValue } from "../declarations/value.js"
import { ZsGeneric } from "../generics/generic.js"
import { ZsGenericClass } from "../_new_2/declarations/generic-class/generic-class.js"
import { ZsGenericInterface } from "../_new_2/declarations/generic-interface/generic-interface.js"
import { ZsGenericTypeAlias } from "../_new_2/declarations/generic-type-alias/generic-type-alias.js"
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
    [ZsDeclKind.Class]!: ZsClass;
    [ZsDeclKind.Interface]!: ZsInterface;
    [ZsDeclKind.Enum]!: ZsEnum;
    [ZsDeclKind.TypeAlias]!: ZsTypeAlias;
    [ZsDeclKind.Generic]!: ZsGeneric;
    [ZsDeclKind.GenericClass]!: ZsGenericClass;
    [ZsDeclKind.GenericInterface]!: ZsGenericInterface;
    [ZsDeclKind.GenericTypeAlias]!: ZsGenericTypeAlias;
    [ZsDeclKind.Value]!: ZsValue;
    [ZsDeclKind.ExternalImport]!: ZsExternalImport;
    [ZsDeclKind.TypeArg]!: ZsTypeArg;

    [ZsTypeKind.ZsInstantiation]!: ZsInstantiation;
    [ZsTypeKind.ZsThis]!: ZsThis;
    [ZsTypeKind.ZsGenericFunction]!: ZsGenericFunction;
    [ZsTypeKind.ZsMappingKeyRef]!: ZsMappedKeyRef;
    [ZsTypeKind.ZsAstExpr]!: ZsAstExpr;

    [ZsTypeKind.ZsFunction]!: ZsFunction;
    [ZsTypeKind.ZsMapped]!: ZsMapped;
    [ZsTypeKind.ZsKeyof]!: ZsKeyof;
    [ZsTypeKind.ZsIf]!: ZsIf;
    [ZsTypeKind.ZsLookup]!: ZsLookup
}
