import { ZsIf } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../d-helpers.js"

declare.it("infers conditional branches and their replacements", expect => {
    const subject = ZsIf.create(z.string())
    const constrained = subject.extends(() => z.null())
    const thenBranch = constrained.then(() => z.boolean())
    const conditional = thenBranch.else(z.number())
    expect(zs_type_of(conditional)).to_equal(type<boolean | number>)

    const replacedElse = conditional.else(z.string())
    expect(zs_type_of(replacedElse)).to_equal(type<boolean | string>)

    const replacedThen = conditional.then(() => z.literal("matched"))
    expect(zs_type_of(replacedThen)).to_equal(type<"matched" | number>)

    const replacedConstraint = conditional.extends(() => z.unknown())
    expect(zs_type_of(replacedConstraint)).to_equal(type<boolean | number>)

    expect(zs_type_of(conditional)).to_equal(type<boolean | number>)
})
