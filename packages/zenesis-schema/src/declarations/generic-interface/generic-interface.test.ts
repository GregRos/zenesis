import { DeclarationFactory, REGISTER, ZsDeclKind, ZsGenericInterface, ZsProperty } from "@lib"
import { declare, type, type_of } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../_testing/dit-helpers.js"

const owner = { [REGISTER]: () => "0" }
const factory = new DeclarationFactory(owner)
    .forall("T", "U")
    .where("T", variable => variable.extends(z.string()))
    .where("U", variable => variable.extends(z.number()))
const generic = factory
    .interface(function* () {
        yield ZsProperty.create(z.string()).Declare("value")
    })
    .Declare("Interface")

it("creates a named generic interface with its type variables and members", () => {
    expect(generic).toBeInstanceOf(ZsGenericInterface)
    expect(generic.name).toBe("Interface")
    expect(generic.vars.map(variable => variable.name)).toEqual(["T", "U"])
    expect(generic.def).toMatchObject({ zsType: ZsDeclKind.GenericInterface, owner })
    expect([...generic.members].map(member => member.name)).toEqual(["value"])
})

declare.it("makes instances with one positional, constrained argument per variable", expect => {
    const instance = generic.make(z.literal("hello"), z.literal(1))
    expect(type_of(instance.def.generic)).to_equal(type<typeof generic>)
    expect(zs_type_of(instance)).to_equal(type<{ value: string }>)
    expect(zs_type_of(generic.body.resolveValidator())).to_equal(type<{ value: string }>)
    // @ts-expect-error Every variable requires an argument.
    generic.make(z.string())
    // @ts-expect-error Extra arguments are rejected.
    generic.make(z.string(), z.number(), z.boolean())
    // @ts-expect-error Constraints are checked by position.
    generic.make(z.number(), z.string())
})
