import { ZodFunction, type ZodType } from "zod"
import { ZsDeclCallSignatures } from "../members/call-signatures.js"
import { AnyZodTuple, type Ref_SchemaDefKind } from "../core/types.js"
import { ZsExternalImport } from "../containers/foreign-import.js"
import { ZsImportedReference } from "../containers/zenesis-import.js"
import { ZsTypeAlias } from "../declarations/alias.js"
import { ZsClass } from "../declarations/classlike/class.js"
import { ZsInterface } from "../declarations/classlike/interface.js"
import { ZsEnum } from "../declarations/enum.js"
import { ZsValue } from "../declarations/value.js"
import { ZsFunction } from "../expressions/function.js"
import { ZsGenericFunction } from "../expressions/generic-function.js"
import { ZsMappedKeyRef } from "../expressions/map-arg.js"
import { ZsGeneric } from "../generics/generic.js"
import { ZsTypeArg } from "../generics/type-arg.js"
import { ZsDeclConstructSignature } from "../members/construct-signature.js"
import { ZsDeclConstructor } from "../members/constructor.js"
import { ZsImplements } from "../members/implements.js"
import { ZsIndexer } from "../members/indexer.js"
import { ZsDeclProperty } from "../members/property.js"
import { ZsDeclMethod } from "../members/method.js"
import type { ZsMonoLike } from "../core/mono-type.js"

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

export type ZsFunctionLike = ZsFunction | ZsGenericFunction

/**
 * Any declaration or reference to a class-like object-oriented type. That is, a class or interface.
 */
export type ZsClassLike = ZsClass | ZsInterface

export type ZsClassTypeLike = ZsClassLike | ZsGeneric<ZsClassLike>

/**
 * A type that can be declared generic. That is, a class, interface, or type alias.
 */
export type ZsGeneralizableType = ZsClassLike | ZsTypeAlias
/**
 * A type or function that can be declared generic.
 */
export type ZsGeneralizable = ZsGeneralizableType | ZsFunction

/**
 * Any declaration or reference to a type that can be the result of `make`
 * to instantiate a generic. That is, a class, interface, type alias, or foreign import.
 */
export type ZsMakeResultType = ZsGeneralizableType | ZsExternalImport
/**
 * Any declaration or reference to a type that can be declared by a module. That is,
 * a class, interface, type alias, or enum.
 */
export type ZsModuleDeclarableType = ZsGeneralizableType | ZsEnum

export type ZsImport = ZsExternalImport | ZsImportedReference

/**
 * Any type node that needs to be declared in one place and referenced somewhere else. Includes
 * {@link ZsModuleDeclarableType}, as well as type variables.
 */
export type ZsDeclarableType =
    | ZsModuleDeclarableType
    | ZsTypeArg
    | ZsMappedKeyRef

/**
 * Any type or generic that can be declared in a module.
 */
export type ZsModuleDeclarableTypeLike = ZsModuleDeclarableType | ZsGeneric

/**
 * A type or generic that must be declared in one place and referenced somewhere else.
 * Either {@see ZsDeclarableType} or any generic type.
 */
export type ZsDeclarableTypeLike = ZsDeclarableType | ZsGeneric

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
 * {@link ZsExportableType}, a generic type, or a generic imported type.
 */
export type ZsExportableTypeLike = ZsExportableType | ZsGeneric

/**
 * Any reference that can be exported by a module.
 */
export type ZsExportable = ZsExportableTypeLike | ZsValue

/**
 * Any reference to a generic. That is, a schema node that can be instantiated using `make` to produce a complete type.
 */
export type ZsMakable = ZsGeneric | ZsExternalImport

/**
 * Any node that can be used as a reference to a type.
 */
export type ZsReferableType = ZsDeclarableType | ZsExternalImport

export type ZsImplementable = ZsClassLike | ZsExternalImport

export type ZsReferableTypeLike = ZsReferableType | ZsGeneric

export type InterfaceMember =
    | ZsDeclProperty
    | ZsDeclMethod
    | ZsImplements
    | ZsIndexer

export type ClassMember = InterfaceMember | ZsDeclConstructor

export type ObjectTypeLiteralMember =
    | ZsDeclCallSignatures
    | ZsDeclProperty
    | ZsDeclMethod
    | ZsIndexer
    | ZsDeclConstructSignature

export type ZsMember = ObjectTypeLiteralMember | ClassMember
export type Ctor<Schema extends ZsMonoLike> = {
    new (...args: any[]): Schema
}
