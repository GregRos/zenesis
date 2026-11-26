import { ZsIf } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../../test/d-helpers.js"

declare.it("infers conditional branches and their replacements", expect => {
    const subject = ZsIf.create(z.string())
    const constrained = subject.extends(() => z.null())
    const thenBranch = constrained.true(() => z.boolean())
    const conditional = thenBranch.false(z.number())
    expect(zs_type_of(conditional)).to_equal(type<boolean | number>)

    expect(zs_type_of(conditional.false(z.string()))).to_equal(
        type<boolean | string>
    )

    expect(zs_type_of(conditional.true(() => z.literal("matched")))).to_equal(
        type<"matched" | number>
    )

    expect(zs_type_of(conditional.extends(() => z.unknown()))).to_equal(
        type<boolean | number>
    )

    expect(zs_type_of(conditional)).to_equal(type<boolean | number>)
})
