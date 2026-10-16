import { ZsIf } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"

declare.it("infers conditional branches and their replacements", expect => {
    const subject = ZsIf.create(z.string())
    const constrained = subject.extends(() => z.null())
    const thenBranch = constrained.then(() => z.boolean())
    const conditional = thenBranch.else(z.number())
    expect(type<z.infer<typeof conditional>>).to_equal(type<boolean | number>)

    const replacedElse = conditional.else(z.string())
    expect(type<z.infer<typeof replacedElse>>).to_equal(type<boolean | string>)

    const replacedThen = conditional.then(() => z.literal("matched"))
    expect(type<z.infer<typeof replacedThen>>).to_equal(
        type<"matched" | number>
    )

    const replacedConstraint = conditional.extends(() => z.unknown())
    expect(type<z.infer<typeof replacedConstraint>>).to_equal(
        type<boolean | number>
    )

    expect(type<z.infer<typeof conditional>>).to_equal(type<boolean | number>)
})
