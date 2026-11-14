import { zodToZsFunction } from "@lib/utils/zod-to-zs-function"
import { AnyTypeKind, ZsFunction } from "@zenesis/schema"
import { z } from "zod"

it("retains the input tuple and output schema when converting a native function", () => {
    const input = z
        .tuple([z.string().meta({ name: "value" }), z.number().optional()])
        .rest(z.boolean().meta({ name: "flags" }))
    const output = z.promise(z.array(z.string()))
    const native = z.function({ input, output })

    const converted = zodToZsFunction(native.def)

    expect(converted).toBeInstanceOf(ZsFunction)
    expect(converted.def.type).toBe("custom")
    expect(converted.def.zsType).toBe(AnyTypeKind.ZsFunction)
    expect(converted.def.args).toBe(input)
    expect(converted.def.returns).toBe(output)
})
