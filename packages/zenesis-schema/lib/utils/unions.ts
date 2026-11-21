import { ZodFunction, type ZodType } from "zod"
import type { AnyZodTuple, ZsMonoLike } from "../core/constraints.js"
import type { ZsTypeArg } from "../core/generics/type-arg.js"
import type { ZsClass } from "../declarations/class/class.js"
import type { ZsEnum } from "../declarations/enum/enum.js"
import type { ZsGenericClass } from "../declarations/generic-class/generic-class.js"
import type { ZsGenericInterface } from "../declarations/generic-interface/generic-interface.js"
import type { ZsGenericTypeAlias } from "../declarations/generic-type-alias/generic-type-alias.js"
import type { ZsInterface } from "../declarations/interface/interface.js"
import type { ZsTypeAlias } from "../declarations/type-alias/type-alias.js"
import type { ZsValue } from "../declarations/value/value.js"
import type { ZsFunction } from "../expressions/function.js"
import type { ZsGenericFunction } from "../expressions/generic-function.js"
import type { ZsMappedKeyRef } from "../expressions/map-arg.js"
import type { ZsCall } from "../members/call/call.js"
import type { ZsConstruct } from "../members/construct/construct.js"
import type { ZsConstructor } from "../members/constructor/constructor.js"
import type { ZsIndexer } from "../members/indexer/indexer.js"
import type { ZsMethod } from "../members/method/method.js"
import type { ZsProperty } from "../members/property/property.js"
import type { $ZsImportRef } from "../modules/declaration-provider/create-import-reference.js"
import type { ZsExternalImport } from "../modules/external-module/external-import.js"

export type { TypeOfZodLike, ZsFunctionLike } from "../core/constraints.js"

/**
 * A non-generic function expression, represented using a `zod` or `zenesis` function node.
 */
export type ZsOrZodFunction = ZsFunction | ZodFunction<any, any>

export type NormalizeFunctions<F extends ZsOrZodFunction> =
    F extends ZodFunction<infer Args, infer Return>
        ? Args extends AnyZodTuple
            ? Return extends ZodType
                ? ZsFunction<Args, Return>
                : never
            : never
        : F
/**
 * A `zod` or `zenesis` function node, or a `zenesis` generic function node.
 */
export type ZsOrZodFunctionLike = ZsOrZodFunction | ZsGenericFunction

export type ZodLike<T> = {
    _zod: {
        output: T
    }
}

/**
 * Any generic declaration. That is, a generic class, interface, or type alias.
 */
export type ZsGenericType = ZsGenericClass | ZsGenericInterface | ZsGenericTypeAlias

/**
 * Any declaration or reference to a class-like object-oriented type. That is, a class or interface.
 */
export type ZsClassLike = ZsClass | ZsInterface

export type ZsClassTypeLike = ZsClassLike | ZsGenericClass | ZsGenericInterface

/**
 * A type that can be declared generic. That is, a class, interface, or type alias.
 */
export type ZsGeneralizableType = ZsClassLike | ZsTypeAlias
/**
 * A type or function that can be declared generic.
 */
export type ZsGeneralizable = ZsGeneralizableType | ZsFunction

/**
 * Any declaration or reference to a type that can be declared by a module. That is,
 * a class, interface, type alias, or enum.
 */
export type ZsModuleDeclarableType = ZsGeneralizableType | ZsEnum

export type ZsImport = ZsExternalImport | $ZsImportRef

/**
 * Any type node that needs to be declared in one place and referenced somewhere else. Includes
 * {@link ZsModuleDeclarableType}, as well as type variables.
 */
export type ZsDeclarableType = ZsModuleDeclarableType | ZsTypeArg | ZsMappedKeyRef

/**
 * Any type or generic that can be declared in a module.
 */
export type ZsModuleDeclarableTypeLike = ZsModuleDeclarableType | ZsGenericType

/**
 * A type or generic that must be declared in one place and referenced somewhere else.
 * Either {@see ZsDeclarableType} or any generic type.
 */
export type ZsDeclarableTypeLike = ZsDeclarableType | ZsGenericType

/**
 * A {@see ZsDeclarableTypeLike}, external import, or value declaration.
 */
export type ZsDeclarable = ZsDeclarableTypeLike | ZsExternalImport | ZsValue

/**
 * Any module-declarable type or foreign import that can be exported by a module.
 */
export type ZsExportableType = ZsModuleDeclarableType | ZsExternalImport

/**
 * Any reference to a type or type constructor that can be exported by a module, including
 * {@link ZsExportableType} or a generic type.
 */
export type ZsExportableTypeLike = ZsExportableType | ZsGenericType

/**
 * Any reference that can be exported by a module.
 */
export type ZsExportable = ZsExportableTypeLike | ZsValue

/**
 * Any reference to a generic. That is, a schema node that can be instantiated using `make` to produce a complete type.
 */
export type ZsMakable = ZsGenericType | ZsExternalImport

/**
 * Any node that can be used as a reference to a type.
 */
export type ZsReferableType = ZsDeclarableType | ZsExternalImport

export type ZsImplementable = ZsClassLike | ZsExternalImport

export type ZsReferableTypeLike = ZsReferableType | ZsGenericType

export type InterfaceMember = ZsProperty | ZsMethod<string> | ZsIndexer

export type ClassMember = InterfaceMember | ZsConstructor

export type ObjectTypeLiteralMember = ZsCall | ZsProperty | ZsMethod<string> | ZsIndexer | ZsConstruct

export type ZsMember = ObjectTypeLiteralMember | ClassMember
export type Ctor<Schema extends ZsMonoLike> = {
    new (...args: any[]): Schema
}