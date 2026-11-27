import { ZsFunction, ZsMethod, ZsProperty, type $MembersShape } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { owner } from "@testing"

type Flat<T> = { [K in keyof T]: T[K] }

const scope = owner()

declare.it("intersects the shapes of several members", expect => {
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const run = ZsMethod.create([fn], scope).Declare("run")
    const other = ZsMethod.create([fn], scope).Declare("other")
    const callback = ZsProperty.create(fn, scope).Declare("callback")
    type Shape = $MembersShape<typeof run | typeof other | typeof callback>
    expect(type<Flat<Shape>>).to_equal(
        type<{
            run: (arg: string) => number
            other: (arg: string) => number
            callback: (arg: string) => number
        }>
    )
})
