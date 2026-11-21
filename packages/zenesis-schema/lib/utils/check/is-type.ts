import { ZodFunction, ZodType } from "zod"
import type { ZsMonoLike } from "../../core/constraints.js"
import { ZsTypeArg } from "../../core/generics/type-arg.js"
import { ZsClass } from "../../declarations/class/class.js"
import { ZsEnum } from "../../declarations/enum/enum.js"
import { ZsGenericClass } from "../../declarations/generic-class/generic-class.js"
import { ZsGenericInterface } from "../../declarations/generic-interface/generic-interface.js"
import { ZsGenericTypeAlias } from "../../declarations/generic-type-alias/generic-type-alias.js"
import { ZsInterface } from "../../declarations/interface/interface.js"
import { ZsTypeAlias } from "../../declarations/type-alias/type-alias.js"
import { ZsValue } from "../../declarations/value/value.js"
import { ZsFunction } from "../../expressions/function.js"
import { ZsGenericFunction } from "../../expressions/generic-function.js"
import { ZsMappedKeyRef } from "../../expressions/map-arg.js"
import { ZsThis } from "../../expressions/this.js"
import { ZsExternalImport } from "../../modules/external-module/external-import.js"
import type {
    ZsGenericType,
    ZsClassLike,
    ZsDeclarable,
    ZsDeclarableType,
    ZsDeclarableTypeLike,
    ZsExportable,
    ZsExportableType,
    ZsExportableTypeLike,
    ZsGeneralizable,
    ZsGeneralizableType,
    ZsImplementable,
    ZsMakable,
    ZsModuleDeclarableType,
    ZsModuleDeclarableTypeLike,
    ZsOrZodFunction,
    ZsOrZodFunctionLike,
    ZsReferableType,
    ZsReferableTypeLike
} from "../unions.js"

export function isGenericType(obj: any): obj is ZsGenericType {
    return (
        obj instanceof ZsGenericClass ||
        obj instanceof ZsGenericInterface ||
        obj instanceof ZsGenericTypeAlias
    )
}

export function isZodType(obj: any): obj is ZsMonoLike {
    return obj instanceof ZodType
}

export function isZsOrZodFunction(obj: any): obj is ZsOrZodFunction {
    return obj instanceof ZsFunction || obj instanceof ZodFunction
}

export function isZsFunctionLike(obj: any): obj is ZsOrZodFunctionLike {
    return isZsOrZodFunction(obj) || obj instanceof ZsGenericFunction
}

export function isImplementable(obj: any): obj is ZsImplementable {
    return isClassLike(obj) || isForeignImport(obj)
}

export function isClassLike(obj: any): obj is ZsClassLike {
    return obj instanceof ZsClass || obj instanceof ZsInterface
}

export function isGeneralizable(obj: any): obj is ZsGeneralizable {
    return (
        isClassLike(obj) || obj instanceof ZsTypeAlias || isZsOrZodFunction(obj)
    )
}

export function isGeneralizableType(obj: any): obj is ZsGeneralizableType {
    return isClassLike(obj) || obj instanceof ZsTypeAlias
}

export function isModuleDeclarableType(
    obj: any
): obj is ZsModuleDeclarableType {
    return isGeneralizableType(obj) || obj instanceof ZsEnum
}

export function isDeclarableType(obj: any): obj is ZsDeclarableType {
    return (
        isModuleDeclarableType(obj) ||
        obj instanceof ZsTypeArg ||
        obj instanceof ZsMappedKeyRef
    )
}
export function isModuleDeclarableTypeLike(
    obj: any
): obj is ZsModuleDeclarableTypeLike {
    return isModuleDeclarableType(obj) || isGenericType(obj)
}

export function isDeclarableTypeLike(obj: any): obj is ZsDeclarableTypeLike {
    return isDeclarableType(obj) || isGenericType(obj)
}

export function isDeclarable(obj: any): obj is ZsDeclarable {
    return (
        isDeclarableTypeLike(obj) ||
        isForeignImport(obj) ||
        obj instanceof ZsValue
    )
}

export function isForeignImport(obj: any): obj is ZsExternalImport {
    return obj instanceof ZsExternalImport
}

function isExportableType(obj: any): obj is ZsExportableType {
    return isModuleDeclarableType(obj) || isForeignImport(obj)
}

export function isExportableTypeLike(obj: any): obj is ZsExportableTypeLike {
    return isExportableType(obj) || isGenericType(obj)
}

export function isExportable(obj: any): obj is ZsExportable {
    return isExportableTypeLike(obj) || (obj as any) instanceof ZsValue
}

export function isMakable(obj: any): obj is ZsMakable {
    return isGenericType(obj) || obj instanceof ZsExternalImport
}

export function isReferableType(obj: any): obj is ZsReferableType {
    return (
        isDeclarableType(obj) ||
        obj instanceof ZsExternalImport ||
        obj instanceof ZsThis
    )
}

export function isReferableTypeLike(obj: any): obj is ZsReferableTypeLike {
    return isReferableType(obj) || isGenericType(obj)
}
