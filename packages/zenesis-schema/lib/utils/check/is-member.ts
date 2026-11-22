import { ZsCall } from "../../members/call/call.js"
import { ZsConstruct } from "../../members/construct/construct.js"
import { ZsConstructor } from "../../members/constructor/constructor.js"
import { ZsIndexer } from "../../members/indexer/indexer.js"
import { ZsMethod } from "../../members/method/method.js"
import { ZsProperty } from "../../members/property/property.js"
import { isAny, isInstanceOf } from "./helpers.js"

export const isCallSignatures = isInstanceOf(ZsCall)

export const isConstructSignatures = isInstanceOf(ZsConstruct)

export const isProperty = isInstanceOf(ZsProperty)

export const isMethod = isInstanceOf(ZsMethod)

export const isConstructor = isInstanceOf(ZsConstructor)

export const isIndexer = isInstanceOf(ZsIndexer)

type _SharedMembers = ZsProperty | ZsMethod | ZsIndexer

const isSharedMember = isAny(isProperty, isMethod, isIndexer)<_SharedMembers>

export type InterfaceMember = _SharedMembers | ZsCall | ZsConstruct

export const isInterfaceMember = isAny(
    isSharedMember,
    isCallSignatures,
    isConstructSignatures
)<InterfaceMember>

export type ClassMember = _SharedMembers | ZsConstructor

export const isClassMember = isAny(isSharedMember, isConstructor)<ClassMember>

export type TypeLiteralMembers = InterfaceMember
