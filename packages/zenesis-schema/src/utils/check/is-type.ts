import { ZodType } from "zod"
import { ZsTypeArg } from "../../core/generics/type-arg.js"
import { ZsClass } from "../../declarations/class/class.js"
import { ZsEnum } from "../../declarations/enum/enum.js"
import { ZsGenericClass } from "../../declarations/generic-class/generic-class.js"
import { ZsGenericInterface } from "../../declarations/generic-interface/generic-interface.js"
import { ZsGenericTypeAlias } from "../../declarations/generic-type-alias/generic-type-alias.js"
import { ZsInterface } from "../../declarations/interface/interface.js"
import { ZsTypeAlias } from "../../declarations/type-alias/type-alias.js"
import { ZsValue } from "../../declarations/value/value.js"
import type { ZsInstantiation } from "../../expressions/generic/instantiation.js"
import { ZsMappedKeyRef } from "../../expressions/mapped/map-arg.js"
import type { ZsExternalImport } from "../../modules/external-module/external-import.js"
import type { ZsAmbient } from "../../modules/ambient/ambient.js"
import { isAny, isInstanceOf } from "./helpers.js"
import { isZsInstantiationOf } from "./is-expr.js"
import { isZsAmbient, isZsExternalImport } from "./is-reference.js"

export const isZsClass = isInstanceOf(ZsClass)

export const isZsInterface = isInstanceOf(ZsInterface)

export const isZsEnum = isInstanceOf(ZsEnum)

export const isZsTypeAlias = isInstanceOf(ZsTypeAlias)

export const isZsGenericClass = isInstanceOf(ZsGenericClass)

export const isZsGenericInterface = isInstanceOf(ZsGenericInterface)

export const isZsGenericTypeAlias = isInstanceOf(ZsGenericTypeAlias)

export const isZsValue = isInstanceOf(ZsValue)

export const isZsTypeArg = isInstanceOf(ZsTypeArg)

export const isZsMappedKeyRef = isInstanceOf(ZsMappedKeyRef)

export const isZodType = isInstanceOf(ZodType)

/** Any declaration or reference to a class-like object-oriented type. That is, a class or interface. */
export type ZsClasslike = ZsClass | ZsInterface

export const isZsClasslike = isAny(isZsClass, isZsInterface)<ZsClasslike>

export type ZsGenericClasslike = ZsGenericClass | ZsGenericInterface

export const isZsGenericClasslike = isAny(
    isZsGenericClass,
    isZsGenericInterface
)<ZsGenericClasslike>

/** Any generic declaration. That is, a generic class, interface, or type alias. */
export type ZsGenericType = ZsGenericClass | ZsGenericInterface | ZsGenericTypeAlias

export const isZsGeneric = isAny(isZsGenericClasslike, isZsGenericTypeAlias)<ZsGenericType>

export type ZsClassImplementable =
    | ZsClasslike
    | ZsExternalImport
    | ZsAmbient
    | ZsInstantiation<ZsGenericClasslike>

export const isZsClassImplementable = isAny(
    isZsClasslike,
    isZsExternalImport,
    isZsAmbient,
    isZsInstantiationOf(isZsGenericClasslike)
)<ZsClassImplementable>

export type ZsClassExtensible =
    | ZsClass
    | ZsInstantiation<ZsGenericClass>
    | ZsExternalImport
    | ZsAmbient

export const isZsClassExtensible = isAny(
    isZsClass,
    isZsInstantiationOf(isZsGenericClass),
    isZsExternalImport,
    isZsAmbient
)<ZsClassExtensible>

export type ZsInterfaceExtensible =
    | ZsClassExtensible
    | ZsInterface
    | ZsInstantiation<ZsGenericInterface>

export const isZsInterfaceExtensible = isAny(
    isZsClassExtensible,
    isZsInterface,
    isZsInstantiationOf(isZsGenericInterface)
)<ZsInterfaceExtensible>

/**
 * Any declaration or reference to a type that can be declared by a module. That is, a class,
 * interface, type alias, or enum.
 */
export type ZsDeclarableType = ZsClasslike | ZsTypeAlias | ZsEnum

export const isZsDeclarableType = isAny(isZsClasslike, isZsTypeAlias, isZsEnum)<ZsDeclarableType>

/** A type argument or mapped key reference scoped to its enclosing type. */
export type ZsScopedTypeRef = ZsTypeArg | ZsMappedKeyRef

export const isZsScopedTypeRef = isAny(isZsTypeArg, isZsMappedKeyRef)<ZsScopedTypeRef>

/** Any type or generic that can be declared in a module. */
export type ZsDeclarableTypeLike = ZsDeclarableType | ZsGenericType

export const isZsDeclarableTypeLike = isAny(isZsDeclarableType, isZsGeneric)<ZsDeclarableTypeLike>

/** A {@see ZsDeclarableTypeLike}, external import, or value declaration. */
export type ZsDeclarable = ZsDeclarableTypeLike | ZsExternalImport | ZsValue

export const isZsDeclarable = isAny(
    isZsDeclarableTypeLike,
    isZsExternalImport,
    isZsValue
)<ZsDeclarable>

/** Any module-declarable type or foreign import that can be exported by a module. */
export type ZsExportableType = ZsDeclarableType | ZsExternalImport

const isExportableType = isAny(isZsDeclarableType, isZsExternalImport)<ZsExportableType>

/**
 * Any reference to a type or type constructor that can be exported by a module, including
 * {@link ZsExportableType} or a generic type.
 */
export type ZsExportableTypeLike = ZsExportableType | ZsGenericType

export const isExportableTypeLike = isAny(isExportableType, isZsGeneric)<ZsExportableTypeLike>

/** Any reference that can be exported by a module. */
export type ZsExportable = ZsExportableTypeLike | ZsValue

export const isZsExportable = isAny(isExportableTypeLike, isZsValue)<ZsExportable>

/**
 * Any reference to a generic. That is, a schema node that can be instantiated using `make` to
 * produce a complete type.
 */
export type ZsPossiblyGeneric = ZsGenericType | ZsExternalImport | ZsAmbient

export const isZsPossiblyGeneric = isAny(
    isZsGeneric,
    isZsExternalImport,
    isZsAmbient
)<ZsPossiblyGeneric>

/** Any node that can be used as a reference to a type. */
export type ZsReferableType = ZsDeclarableType | ZsScopedTypeRef | ZsExternalImport | ZsAmbient

export const isZsReferableType = isAny(
    isZsDeclarableType,
    isZsScopedTypeRef,
    isZsExternalImport,
    isZsAmbient
)<ZsReferableType>

export type ZsReferableTypeLike = ZsReferableType | ZsGenericType

export const isZsReferableTypeLike = isAny(isZsReferableType, isZsGeneric)<ZsReferableTypeLike>
