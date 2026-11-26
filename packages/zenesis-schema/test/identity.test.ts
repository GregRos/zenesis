import { jest } from "@jest/globals"
import {
    DeclarationFactory,
    REGISTER,
    ZsEnum,
    ZsExternalImport,
    ZsExternalModule,
    ZsMappedKeyRef,
    ZsTypeAlias,
    ZsTypeVar
} from "@lib"
import { z } from "zod"

// Cross-cutting invariant: every kind of identified node gets its own ID, whether the ID
// comes from an owner registration or from the global ID provider.
function owner() {
    let counter = 0
    return { [REGISTER]: jest.fn(() => `${counter++}`) }
}

it("allocates distinct identities for new declarations across factories", () => {
    const scope = owner()
    const factory = new DeclarationFactory(scope)
    const declarations = [
        factory.class(function* () {}).Declare("Parent"),
        factory.class(function* () {}).Declare("Child"),
        factory.interface(function* () {}).Declare("Interface"),
        ZsTypeAlias.create(() => z.string()).Declare("Text", scope),
        ZsTypeAlias.create(() => z.string()).Declare("Text", scope),
        ZsEnum.create({ Red: "red" }).Declare("Color", scope),
        factory.const(z.string()).Declare("value"),
        factory
            .forall("T")
            .typeAlias((_, { T }) => T)
            .Declare("Generic"),
        ZsExternalImport.create("Entity", ZsExternalModule.create("X")),
        ZsTypeVar.create("T").arg,
        ZsMappedKeyRef.create("K", z.literal("key"))
    ]

    expect(new Set(declarations.map(node => node.id)).size).toBe(declarations.length)
})
