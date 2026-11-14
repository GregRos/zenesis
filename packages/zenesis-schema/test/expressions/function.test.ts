import { ZsFunction, ZsTypeKind } from "@lib"
import { z } from "zod"

it("creates a function schema with default arguments and return type", () => {
    const fn = ZsFunction.create().returns(z.unknown())

    expect(fn).toBeInstanceOf(ZsFunction)
    expect(fn.def.type).toBe("custom")
    expect(fn.def.zsType).toBe(ZsTypeKind.ZsFunction)
    expect(fn.def.args).toBeInstanceOf(z.ZodTuple)
    expect(fn.def.args.def.items).toHaveLength(0)
    expect(fn.def.returns).toBeInstanceOf(z.ZodUnknown)
})

it("sets argument, rest, and return schemas", () => {
    const fn = ZsFunction.create(z.string())
        .rest(z.number())
        .returns(z.boolean())

    expect(fn.def.args.def.items).toHaveLength(1)
    expect(fn.def.args.def.items[0]).toBeInstanceOf(z.ZodString)
    expect(fn.def.args.def.rest).toBeInstanceOf(z.ZodNumber)
    expect(fn.def.returns).toBeInstanceOf(z.ZodBoolean)

    const parsed = fn.actsLike.parse(
        (text: string, ...numbers: number[]) => text.length + numbers.length > 0
    )
    expect(parsed("hello", 1)).toBe(true)
    expect(() => Reflect.apply(parsed, undefined, [1, 2])).toThrow()
})

it("preserves the argument schema when replacing the return schema", () => {
    const original = ZsFunction.create(z.string()).returns(z.unknown())
    const changed = original.returns(z.number())

    expect(changed).toBeInstanceOf(ZsFunction)
    expect(changed.def.args).toBe(original.def.args)
    expect(changed.def.returns).toBeInstanceOf(z.ZodNumber)
    expect(original.def.returns).toBeInstanceOf(z.ZodUnknown)
})
