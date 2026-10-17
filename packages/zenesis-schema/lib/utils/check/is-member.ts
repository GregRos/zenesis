import { ZsValue } from "../../declarations/value"
import { ZsDeclConstructor } from "../../members/constructor"
import { ZsImplements } from "../../members/implements"
import { ZsIndexer } from "../../members/indexer"
import { ZsDeclProperty } from "../../members/property"
import { ZsDeclMethod } from "../../members/method"
import { ZsDeclCallSignatures } from "../../members/call-signatures"

export function isCallSignatures(
    input: unknown
): input is ZsDeclCallSignatures {
    return input instanceof ZsDeclCallSignatures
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

export function isConstructor(input: any): input is ZsDeclConstructor {
    return input instanceof ZsDeclConstructor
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
    | ZsDeclConstructor {
    return isInterfaceMember(input) || isConstructor(input)
}

export function isValue(input: any): input is ZsValue {
    return input instanceof ZsDeclProperty && !input.valueType
}
