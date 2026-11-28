import { z } from "zod"
import { ZsDeclKind } from "../declarations/kinds.js"
import { ZodTypeKind, ZsTypeKind } from "../core/type-kind.js"
import type { _ZsInstantiation } from "./generic/instantiation.js"
import type { ZsExternalImport } from "../modules/external-module/external-import.js"
import type { ZsTypeArg } from "../core/generics/type-arg.js"
import type { $ZsMonoLike } from "../core/bases/constraints.js"
import type { ZsTypeAlias } from "../declarations/type-alias/type-alias.js"
import type { ZsClass } from "../declarations/class/class.js"
import type { ZsInterface } from "../declarations/interface/interface.js"
import type { ZsEnum } from "../declarations/enum/enum.js"
import type { ZsValue } from "../declarations/value/value.js"
import type { ZsGenericClass } from "../declarations/generic-class/generic-class.js"
import type { ZsGenericInterface } from "../declarations/generic-interface/generic-interface.js"
import type { ZsGenericTypeAlias } from "../declarations/generic-type-alias/generic-type-alias.js"
import type { ZsAmbient } from "../modules/ambient/ambient.js"
import { ZsFunction } from "./function/function.js"
import { ZsGenericFunction } from "./function/generic-function.js"
import { ZsIf } from "./conditional/if.js"
import { ZsKeyof } from "./key/keyof.js"
import { ZsLookup } from "./key/lookup.js"
import { ZsMappedKeyRef } from "./mapped/map-arg.js"
import { ZsMapped } from "./mapped/mapped.js"
import { ZsThis } from "./scoped/this.js"

/**
 * This is a table of all the first party schemas. It makes various types aware of all schemas using
 * their preferred types.
 *
 * You will never need to make instances of this class.
 */
export abstract class ZodTypeNodeTable {
    [ZodTypeKind.ZodTransform]!: z.ZodTransform;
    [ZodTypeKind.ZodPipeline]!: z.ZodPipe<z.ZodType, z.ZodType>;
    [ZodTypeKind.ZodEnum]!: z.ZodEnum;
    [ZodTypeKind.ZodDate]!: z.ZodDate;
    [ZodTypeKind.ZodPromise]!: z.ZodPromise<$ZsMonoLike>;
    [ZodTypeKind.ZodReadonly]!: z.ZodReadonly<$ZsMonoLike>;
    [ZodTypeKind.ZodMap]!: z.ZodMap<$ZsMonoLike, $ZsMonoLike>;
    [ZodTypeKind.ZodSet]!: z.ZodSet<$ZsMonoLike>;
    [ZodTypeKind.ZodRecord]!: z.ZodRecord<z.ZodType<PropertyKey>, $ZsMonoLike>;
    [ZodTypeKind.ZodLiteral]!: z.ZodLiteral;
    [ZodTypeKind.ZodTemplateLiteral]!: z.ZodTemplateLiteral;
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
    [ZodTypeKind.ZodLazy]!: z.ZodLazy<$ZsMonoLike>;
    [ZodTypeKind.ZodCatch]!: z.ZodCatch<$ZsMonoLike>;
    [ZodTypeKind.ZodDefault]!: z.ZodDefault<$ZsMonoLike>;
    [ZodTypeKind.ZodPrefault]!: z.ZodPrefault<$ZsMonoLike>;
    [ZodTypeKind.ZodNonOptional]!: z.ZodNonOptional<$ZsMonoLike>;
    [ZodTypeKind.ZodExactOptional]!: z.ZodExactOptional<$ZsMonoLike>;
    [ZodTypeKind.ZodOptional]!: z.ZodOptional<$ZsMonoLike>;
    [ZodTypeKind.ZodUnion]!: z.ZodUnion<$ZsMonoLike[]>;
    [ZodTypeKind.ZodNullable]!: z.ZodNullable<$ZsMonoLike>;
    [ZodTypeKind.ZodFunction]!: z.ZodFunction<z.ZodTuple<z.ZodType[], z.ZodType | null>, z.ZodType>;
    [ZodTypeKind.ZodObject]!: z.ZodObject<Record<string, $ZsMonoLike>>;
    [ZodTypeKind.ZodTuple]!: z.ZodTuple<z.ZodType[], z.ZodType | null>;
    [ZodTypeKind.ZodIntersection]!: z.ZodIntersection<$ZsMonoLike, $ZsMonoLike>;
    [ZodTypeKind.ZodArray]!: z.ZodArray<$ZsMonoLike>
}

export abstract class ZsTypeNodeTable {
    [ZsDeclKind.Class]!: ZsClass;
    [ZsDeclKind.Interface]!: ZsInterface;
    [ZsDeclKind.Enum]!: ZsEnum;
    [ZsDeclKind.TypeAlias]!: ZsTypeAlias;
    [ZsDeclKind.GenericClass]!: ZsGenericClass;
    [ZsDeclKind.GenericInterface]!: ZsGenericInterface;
    [ZsDeclKind.GenericTypeAlias]!: ZsGenericTypeAlias;
    [ZsDeclKind.Value]!: ZsValue;
    [ZsDeclKind.ExternalImport]!: ZsExternalImport;
    [ZsDeclKind.TypeArg]!: ZsTypeArg;

    [ZsTypeKind.ZsInstantiation]!: _ZsInstantiation;
    [ZsTypeKind.ZsThis]!: ZsThis;
    [ZsTypeKind.ZsGenericFunction]!: ZsGenericFunction;
    [ZsTypeKind.ZsMappingKeyRef]!: ZsMappedKeyRef;
    [ZsTypeKind.ZsAmbient]!: ZsAmbient;

    [ZsTypeKind.ZsFunction]!: ZsFunction;
    [ZsTypeKind.ZsMapped]!: ZsMapped;
    [ZsTypeKind.ZsKeyof]!: ZsKeyof;
    [ZsTypeKind.ZsIf]!: ZsIf;
    [ZsTypeKind.ZsLookup]!: ZsLookup
}
