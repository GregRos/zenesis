import { REGISTER, ZsClass, ZsProperty } from "@lib/index"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "./d-helpers.js"

declare.it("", expect => {
    const cls = ZsClass.create(function* () {
        yield ZsProperty.create(z.string()).Declare("xyz")
    }).Declare("MyClass", { [REGISTER]: () => "0" })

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
