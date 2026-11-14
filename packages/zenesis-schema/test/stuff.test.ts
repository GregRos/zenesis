import { ZsClass, ZsMemberBody, ZsDeclProperty } from "@lib/index"
import { z } from "zod"

it("works", () => {
    const cls = ZsClass.create(
        "abc",
        ZsMemberBody.create(function* () {
            yield ZsDeclProperty.create("a", z.string())
        })
    )
    const sss = cls
        .meta({
            name: "x",
            desc: "xyz"
        })
        .describe("a: 1")

    console.log(sss.meta())
})
