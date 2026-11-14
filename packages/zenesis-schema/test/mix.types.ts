import { ZsClass, ZsMemberBody, ZsDeclProperty } from "@lib/index"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "./d-helpers.js"

declare.it("", expect => {
    const cls = ZsClass.create(
        "MyClass",
        ZsMemberBody.create(function* () {
            yield ZsDeclProperty.create("xyz", z.string())
        })
    )

    const a = z.object({
        a: cls
    })

    expect(zs_type_of(a)).to_equal(
        type<{
            a: {
                xyz: string
            }
        }>
    )
})
