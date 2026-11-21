import { ZsCall } from "../../members/call/call.js"
import { ZsConstructor } from "../../members/constructor/constructor.js"
import { ZsIndexer } from "../../members/indexer/indexer.js"
import { ZsMethod } from "../../members/method/method.js"
import { ZsProperty } from "../../members/property/property.js"
import { ZsValue } from "../../declarations/value/value.js"
import type { ClassMember, InterfaceMember } from "../unions.js"

export function isCallSignatures(input: unknown): input is ZsCall {
    return input instanceof ZsCall
}

export function isProperty(input: unknown): input is ZsProperty {
    return input instanceof ZsProperty
}

export function isMethod(input: unknown): input is ZsMethod<string> {
    return input instanceof ZsMethod
}

export function isConstructor(input: unknown): input is ZsConstructor {
    return input instanceof ZsConstructor
}

export function isIndexer(input: unknown): input is ZsIndexer {
    return input instanceof ZsIndexer
}

export function isInterfaceMember(input: unknown): input is InterfaceMember {
    return isProperty(input) || isMethod(input) || isIndexer(input)
}

export function isClassMember(input: unknown): input is ClassMember {
    return isInterfaceMember(input) || isConstructor(input)
}

export function isValue(input: unknown): input is ZsValue {
    return input instanceof ZsValue && !input.annotation
}