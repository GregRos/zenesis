import {
    ZsCall,
    ZsConstruct,
    ZsConstructor,
    ZsFunction,
    ZsProperty,
    isZsCallSignatures,
    isZsClassMember,
    isZsInterfaceMember
} from "@lib"
import { z } from "zod"
import { owner } from "@testing"

const scope = owner()
const fn = ZsFunction.create(z.string()).returns(z.number())
const property = ZsProperty.create(z.string(), scope).Declare("name")
const call = ZsCall.create([fn], scope).Declare()
const construct = ZsConstruct.create([fn], scope).Declare()
const constructor = ZsConstructor.create(z.tuple([]), scope).Declare()

type Case = readonly [label: string, input: unknown]

describe("isZsInterfaceMember", () => {
    it.each<Case>([
        ["properties", property],
        ["call signatures", call],
        ["construct signatures", construct]
    ])("accepts %s", (_label, input) => {
        expect(isZsInterfaceMember(input)).toBe(true)
    })

    it("rejects class constructors", () => {
        expect(isZsInterfaceMember(constructor)).toBe(false)
    })
})

describe("isZsClassMember", () => {
    it.each<Case>([
        ["properties", property],
        ["class constructors", constructor]
    ])("accepts %s", (_label, input) => {
        expect(isZsClassMember(input)).toBe(true)
    })

    it.each<Case>([
        ["call signatures", call],
        ["construct signatures", construct]
    ])("rejects %s", (_label, input) => {
        expect(isZsClassMember(input)).toBe(false)
    })
})

describe("isZsCallSignatures", () => {
    it("accepts call signatures", () => {
        expect(isZsCallSignatures(call)).toBe(true)
    })

    it.each<Case>([
        ["function schemas", fn],
        ["construct signatures", construct]
    ])("rejects %s", (_label, input) => {
        expect(isZsCallSignatures(input)).toBe(false)
    })
})
