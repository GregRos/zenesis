import { z } from "zod"
import { ZsForeignImport } from "../containers/foreign-import"
import { ZsTypeKind } from "../core/type-kind"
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
import { ZsOverloads } from "./overloads"
import { ZsThis } from "./this"

/**
 * This is a table of all the first party schemas. It makes various types
 * aware of all schemas using their preferred types.
 *
 * You will never need to make instances of this class.
 */
export abstract class ZodTypeNodeTable {
    transform!: z.ZodTransform
    pipe!: z.ZodPipe<z.ZodType, z.ZodType>
    enum!: z.ZodEnum
    date!: z.ZodDate
    promise!: z.ZodPromise<ZodKindedAny>
    readonly!: z.ZodReadonly<ZodKindedAny>
    map!: z.ZodMap<ZodKindedAny, ZodKindedAny>
    set!: z.ZodSet<ZodKindedAny>
    record!: z.ZodRecord<z.ZodType<PropertyKey>, ZodKindedAny>
    literal!: z.ZodLiteral
    null!: z.ZodNull
    nan!: z.ZodNaN
    undefined!: z.ZodUndefined
    boolean!: z.ZodBoolean
    string!: z.ZodString
    number!: z.ZodNumber
    bigint!: z.ZodBigInt
    any!: z.ZodAny
    unknown!: z.ZodUnknown
    never!: z.ZodNever
    void!: z.ZodVoid
    symbol!: z.ZodSymbol
    lazy!: z.ZodLazy<ZodKindedAny>
    catch!: z.ZodCatch<ZodKindedAny>
    default!: z.ZodDefault<ZodKindedAny>
    prefault!: z.ZodPrefault<ZodKindedAny>
    nonoptional!: z.ZodNonOptional<ZodKindedAny>
    exact_optional!: z.ZodExactOptional<ZodKindedAny>
    optional!: z.ZodOptional<ZodKindedAny>
    union!: z.ZodUnion<ZodKindedAny[]>
    nullable!: z.ZodNullable<ZodKindedAny>
    function!: z.ZodFunction<
        z.ZodTuple<z.ZodType[], z.ZodType | null>,
        z.ZodType
    >
    object!: z.ZodObject<Record<string, ZodKindedAny>>
    tuple!: z.ZodTuple<z.ZodType[], z.ZodType | null>
    intersection!: z.ZodIntersection<ZodKindedAny, ZodKindedAny>
    array!: z.ZodArray<ZodKindedAny>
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
    [ZsTypeKind.ZsLookup]!: ZsLookup;
    [ZsTypeKind.ZsOverloads]!: ZsOverloads
}
