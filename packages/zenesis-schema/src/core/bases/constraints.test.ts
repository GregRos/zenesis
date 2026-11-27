import { ZsTypeAlias, $ZsMonoLike } from "@lib"
import { declare } from "declare-it"
import { z } from "zod"
import { owner } from "@testing"

const scope = owner()

declare.it("$ZsMonoLike accepts native and Zenesis schemas with the given output", () => {
    const native: $ZsMonoLike<boolean> = z.boolean()
    const custom: $ZsMonoLike<boolean> = ZsTypeAlias.create(() => z.boolean(), scope).Declare(
        "Flag"
    )
})

declare.it("$ZsMonoLike rejects native and Zenesis schemas with a different output", () => {
    // @ts-expect-error Native string schemas are not boolean schemas.
    const native: $ZsMonoLike<boolean> = z.string()
    // @ts-expect-error Custom schemas retain their decoded type constraints.
    const custom: $ZsMonoLike<boolean> = ZsTypeAlias.create(() => z.string(), scope).Declare("Text")
})
