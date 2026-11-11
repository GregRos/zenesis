import { ZodFunction, ZodType } from "zod"
import { ZsExternalImport } from "../../containers/foreign-import.js"

import { SchemaOf } from "../../core/types.js"
import { ZsTypeAlias } from "../../declarations/alias.js"
import { ZsClass } from "../../declarations/classlike/class.js"
import { ZsInterface } from "../../declarations/classlike/interface.js"
import { ZsEnum } from "../../declarations/enum.js"
import { ZsValue } from "../../declarations/value.js"
import { ZsFunction } from "../../expressions/function.js"
import { ZsGenericFunction } from "../../expressions/generic-function.js"
import { ZsMappedKeyRef } from "../../expressions/map-arg.js"
import { ZsThis } from "../../expressions/this.js"
import { ZsGeneric } from "../../generics/generic.js"
import { ZsTypeArg } from "../../generics/type-arg.js"
import {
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
    ZsMakeResultType,
    ZsModuleDeclarableType,
    ZsModuleDeclarableTypeLike,
    ZsOrZodFunction,
    ZsOrZodFunctionLike,
    ZsReferableType,
    ZsReferableTypeLike
} from "../unions.js"

export function isZodType(obj: any): obj is SchemaOf {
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

export function isMakeResultType(obj: any): obj is ZsMakeResultType {
    return isGeneralizableType(obj) || obj instanceof ZsExternalImport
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
    return isModuleDeclarableType(obj) || obj instanceof ZsGeneric
}

export function isDeclarableTypeLike(obj: any): obj is ZsDeclarableTypeLike {
    return isDeclarableType(obj) || obj instanceof ZsGeneric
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
    return isExportableType(obj) || obj instanceof ZsGeneric
}

export function isExportable(obj: any): obj is ZsExportable {
    return isExportableTypeLike(obj) || (obj as any) instanceof ZsValue
}

export function isMakable(obj: any): obj is ZsMakable {
    return obj instanceof ZsGeneric || obj instanceof ZsExternalImport
}

export function isReferableType(obj: any): obj is ZsReferableType {
    return (
        isDeclarableType(obj) ||
        obj instanceof ZsExternalImport ||
        obj instanceof ZsThis
    )
}

export function isReferableTypeLike(obj: any): obj is ZsReferableTypeLike {
    return isReferableType(obj) || obj instanceof ZsGeneric
}
