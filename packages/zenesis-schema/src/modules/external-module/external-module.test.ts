import { declare, type, type_of } from "declare-it"
import { ZsModuleKind, ZsWorld } from "@lib"

it("creates external modules with a name but no ID or owner", () => {
    const external = ZsWorld.create("root").external("library")
    expect(external.def.zsType).toBe(ZsModuleKind.External)
    expect(external.name).toBe("library")
    expect(external.def).not.toHaveProperty("id")
    expect(external.def).not.toHaveProperty("owner")
})

declare.it("infers the literal module name", expect => {
    const external = ZsWorld.create("root").external("library")
    expect(type_of(external.name)).to_equal(type<"library">)
})
