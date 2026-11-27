import { DeclarationFactory, REGISTER, ZsDeclKind, ZsGenericTypeAlias, ZsTypeVar } from "@lib"
import { declare, type } from "declare-it"
import { z } from "zod"
import { zs_type_of } from "../../_testing/dit-helpers.js"

const owner = { [REGISTER]: () => "0" }
const factory = new DeclarationFactory(owner)
    .forall("T", "U")
    .where("T", variable => variable.extends(z.string()))
    .where("U", variable => variable.extends(z.number()))
const alias = factory.typeAlias(() => z.boolean()).Declare("Alias")

it("creates a named generic alias with its type variables", () => {
    expect(alias).toBeInstanceOf(ZsGenericTypeAlias)
    expect(alias.name).toBe("Alias")
    expect(alias.vars.map(variable => variable.name)).toEqual(["T", "U"])
    expect(alias.vars[0]).toBeInstanceOf(ZsTypeVar)
    expect(alias.def).toMatchObject({ zsType: ZsDeclKind.GenericTypeAlias, owner })
})

it("resolves its definition to the aliased schema", () => {
    expect(alias.resolveDefinition()).toBeInstanceOf(z.ZodBoolean)
})

declare.it("makes instances with one positional, constrained argument per variable", expect => {
    expect(zs_type_of(alias.resolveDefinition())).to_equal(type<boolean>)
    expect(zs_type_of(alias.make(z.string(), z.number()))).to_equal(type<boolean>)
    alias.make(
        z.string().transform(value => value.length),
        z.number()
    )
    // @ts-expect-error Every variable requires an argument.
    alias.make(z.string())
    // @ts-expect-error Extra arguments are rejected.
    alias.make(z.string(), z.number(), z.boolean())
    // @ts-expect-error Constraints are checked by position.
    alias.make(z.number(), z.string())
})
