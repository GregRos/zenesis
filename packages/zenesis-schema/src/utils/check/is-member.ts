import { ZsCall } from "../../members/call/call.js"
import { ZsConstruct } from "../../members/construct/construct.js"
import { ZsConstructor } from "../../members/constructor/constructor.js"
import { ZsIndexer } from "../../members/indexer/indexer.js"
import { ZsMethod } from "../../members/method/method.js"
import { ZsProperty } from "../../members/property/property.js"
import { isAny, isInstanceOf } from "./helpers.js"

export const isZsCallSignatures = isInstanceOf(ZsCall)

export const isZsConstructSignatures = isInstanceOf(ZsConstruct)

export const isZsProperty = isInstanceOf(ZsProperty)

export const isZsMethod = isInstanceOf(ZsMethod)

export const isConstructor = isInstanceOf(ZsConstructor)

export const isZsIndexer = isInstanceOf(ZsIndexer)

type _SharedMembers = ZsProperty | ZsMethod | ZsIndexer

const isSharedMember = isAny(isZsProperty, isZsMethod, isZsIndexer)<_SharedMembers>

export type ZsInterfaceMember = _SharedMembers | ZsCall | ZsConstruct

export const isZsInterfaceMember = isAny(
    isSharedMember,
    isZsCallSignatures,
    isZsConstructSignatures
)<ZsInterfaceMember>

export type ZsClassMember = _SharedMembers | ZsConstructor

export const isZsClassMember = isAny(isSharedMember, isConstructor)<ZsClassMember>

export type ZsMember = ZsInterfaceMember | ZsClassMember
export const isZsMember = isAny(isZsInterfaceMember, isZsClassMember)<ZsMember>
