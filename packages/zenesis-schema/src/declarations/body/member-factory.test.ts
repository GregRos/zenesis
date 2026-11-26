import { jest } from "@jest/globals"
import { z } from "zod"
import { REGISTER } from "@lib/core/owners/owner"
import { OriginContextTracker } from "@lib/core/owners/owner-tracker"
import { MemberFactory } from "@lib/declarations/body/member-factory"
import { ZsFunction } from "@lib/expressions/function/function"

function owner() {
    return { [REGISTER]: jest.fn(() => "0") }
}

it("passes its owner to every member builder for declaration outside its context", () => {
    const scope = owner()
    const other = owner()
    const factory = new MemberFactory({ id: "parent" }, scope)
    const fn = ZsFunction.create().returns(z.number())
    const property = factory.property(z.string()).optional()
    const method = factory.method([fn]).access("private")
    const indexer = factory.indexer(z.string(), z.number()).readonly()
    const constructor = factory.classConstructor(z.tuple([])).describe("constructor")
    const call = factory.call([fn]).describe("call")
    const construct = factory.construct([fn]).describe("construct")
    expect(scope[REGISTER]).not.toHaveBeenCalled()
    OriginContextTracker.run(other, () => {
        const members = [
            property.Declare("value"),
            method.Declare("run"),
            indexer.Declare(),
            constructor.Declare(),
            call.Declare(),
            construct.Declare()
        ]
        for (const member of members) {
            expect(member.def.owner).toBe(scope)
        }
        expect(members[0].def).toMatchObject({ access: "" })
    })
    expect(scope[REGISTER]).toHaveBeenCalledTimes(6)
    expect(other[REGISTER]).not.toHaveBeenCalled()
})
