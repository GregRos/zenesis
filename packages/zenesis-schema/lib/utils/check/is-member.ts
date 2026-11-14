import { ZsValue } from "../../declarations/value.js"
import { ZsConstructor } from "../../members/constructor.js"
import { ZsImplements } from "../../members/implements.js"
import { ZsIndexer } from "../../members/indexer.js"
import { ZsDeclProperty } from "../../members/property.js"
import { ZsDeclMethod } from "../../members/method.js"
import { ZsCall } from "../../members/call-signatures.js"

export function isCallSignatures(input: unknown): input is ZsCall {
    return input instanceof ZsCall
}

export function isProperty(input: any): input is ZsDeclProperty {
    return input instanceof ZsDeclProperty
}

export function isMethod(input: any): input is ZsDeclMethod {
    return input instanceof ZsDeclMethod
}

export function isImplements(input: any): input is ZsImplements {
    return input instanceof ZsImplements
}

export function isConstructor(input: any): input is ZsConstructor {
    return input instanceof ZsConstructor
}

export function isIndexer(input: any): input is ZsIndexer {
    return input.valueType instanceof ZsIndexer
}

export function isInterfaceMember(
    input: any
): input is ZsDeclProperty | ZsDeclMethod | ZsIndexer | ZsImplements {
    return (
        isProperty(input) ||
        isMethod(input) ||
        isIndexer(input) ||
        isImplements(input)
    )
}

export function isClassMember(
    input: any
): input is
    | ZsDeclProperty
    | ZsDeclMethod
    | ZsIndexer
    | ZsImplements
    | ZsConstructor {
    return isInterfaceMember(input) || isConstructor(input)
}

export function isValue(input: any): input is ZsValue {
    return input instanceof ZsValue && !input.annotation
}
