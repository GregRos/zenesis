import { ForallFunctionBuilder, ZsFunction, ZsGenericFunction } from "@lib"
import { z } from "zod"

const forall = ForallFunctionBuilder.create("T", "U")

it("is created with one type variable per name", () => {
    expect(forall.def.vars.map(v => v.name)).toEqual(["T", "U"])
})

it("where returns a new builder with the named variable replaced", () => {
    const refined = forall.where("T", t => t.extends(z.string()))
    expect(refined).not.toBe(forall)
    expect(refined.def.vars[0].def.extends).toBeInstanceOf(z.ZodString)
    expect(refined.def.vars[1]).toBe(forall.def.vars[1])
})

it("define wraps the function in a generic function over the variables", () => {
    const generic = forall.define(({ T }) => ZsFunction.create(T).returns(z.number()))
    expect(generic).toBeInstanceOf(ZsGenericFunction)
    expect(generic.def.vars).toBe(forall.def.vars)
})

it("define rejects results that are not functions", () => {
    expect(() => forall.define(() => z.string() as any)).toThrow("Invalid forallable")
})
