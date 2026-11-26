import { REGISTER, ZsFunction, ZsMethod, ZsProperty, type $MembersShape } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"

type Flat<T> = { [K in keyof T]: T[K] }

const owner = { [REGISTER]: () => "0" }

declare.it("intersects the shapes of several members", expect => {
    const fn = ZsFunction.create(z.string()).returns(z.number())
    const run = ZsMethod.create([fn], owner).Declare("run")
    const other = ZsMethod.create([fn], owner).Declare("other")
    const callback = ZsProperty.create(fn, owner).Declare("callback")
    type Shape = $MembersShape<typeof run | typeof other | typeof callback>
    expect(type<Flat<Shape>>).to_equal(
        type<{
            run: (arg: string) => number
            other: (arg: string) => number
            callback: (arg: string) => number
        }>
    )
})
