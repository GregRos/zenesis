import { jest } from "@jest/globals"
import { z } from "zod"
import { REGISTER, type ZsOwner } from "@lib/core/owners/owner"
import { bindProducer, OriginContextTracker } from "@lib/core/owners/owner-tracker"

function makeOwner(): ZsOwner {
    return { [REGISTER]: () => "outer" }
}

it("preserves this, arguments and non-iterable results when binding producers", () => {
    const owner = makeOwner()
    const outer = makeOwner()
    const schema = z.string()
    const receiver = { schema }
    const produce = bindProducer(function (this: typeof receiver, name: string) {
        expect(OriginContextTracker.current).toBe(owner)
        expect(this).toBe(receiver)
        expect(name).toBe("local")
        return this.schema
    }, owner)
    OriginContextTracker.run(outer, () => {
        expect(produce.call(receiver, "local")).toBe(schema)
        expect(OriginContextTracker.current).toBe(outer)
    })
    expect(OriginContextTracker.current).toBeUndefined()
})

it("binds iterator cleanup and restores the owner after return and throw", () => {
    const owner = makeOwner()
    const outer = makeOwner()
    const cleanup = jest.fn()
    const produce = bindProducer(function* () {
        try {
            yield 1
        } finally {
            expect(OriginContextTracker.current).toBe(owner)
            cleanup()
        }
    }, owner)
    OriginContextTracker.run(outer, () => {
        const returned = produce()[Symbol.iterator]()
        returned.next()
        returned.return!()
        expect(OriginContextTracker.current).toBe(outer)
        const thrown = produce()[Symbol.iterator]()
        thrown.next()
        const error = new Error("stop")
        expect(() => thrown.throw!(error)).toThrow(error)
        expect(OriginContextTracker.current).toBe(outer)
    })
    expect(cleanup).toHaveBeenCalledTimes(2)
    expect(OriginContextTracker.current).toBeUndefined()
})
