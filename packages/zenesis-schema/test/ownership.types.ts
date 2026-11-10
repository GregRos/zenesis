import {
    AnyZodTuple,
    ModuleScopedFactory,
    ZsClass,
    ZsDeclCallSignatures,
    ZsDeclMethod,
    ZsDeclProperty,
    ZsFunction,
    ZsGeneric,
    ZsInterface,
    ZsMemberDef,
    ZsMemberNodeTable,
    ZsTypeVar,
    ZsTypeKind,
    ZsValue
} from "@lib"
import { ZsDeclarationDef } from "@lib/declarations/common"
import { ZsValueKind } from "@lib/declarations/value"
import { declare, type } from "declare-it"
import { z } from "zod"

declare.it(
    "omits ownership from declaration and member definitions",
    expect => {
        type OwnershipKeys<Def> = Def extends object
            ? Extract<keyof Def, "owner" | "ownerType">
            : never
        type MemberDef = ZsMemberNodeTable[keyof ZsMemberNodeTable]["def"]
        expect(type<OwnershipKeys<ZsDeclarationDef>>).to_equal(type<never>)
        expect(type<OwnershipKeys<ZsMemberDef>>).to_equal(type<never>)
        expect(type<OwnershipKeys<MemberDef>>).to_equal(type<never>)
        expect(type<MemberDef extends ZsMemberDef ? true : false>).to_equal(
            type<true>
        )

        const factory = new ModuleScopedFactory()
        const clss = factory.Class("Box", function* () {})
        const iface = factory.Interface("Contract", function* () {})
        const variable = ZsTypeVar.create("T")
        const generic = ZsGeneric.create(clss, [variable])
        const value = ZsValue.create("count", ZsValueKind.const, z.number())
        type DeclarationDef =
            | typeof clss.def
            | typeof iface.def
            | typeof generic.def
            | typeof value.def
        expect(type<OwnershipKeys<DeclarationDef>>).to_equal(type<never>)

        const namedClass: ZsClass<"Box"> = clss
        const namedInterface: ZsInterface<"Contract"> = iface
        const namedVariable: ZsTypeVar<"T"> = variable
        const namedProperty: ZsDeclProperty<"count", number> =
            ZsDeclProperty.create("count", z.number())
        const fn = new ZsFunction<AnyZodTuple>({
            type: ZsTypeKind.ZsFunction,
            args: z.tuple([z.string()]),
            returns: z.number()
        })
        const method: ZsDeclMethod<"run", [typeof fn], false> =
            ZsDeclMethod.create("run", [fn])
        expect(type<typeof namedClass.name>).to_equal(type<"Box">)
        expect(type<typeof namedInterface.name>).to_equal(type<"Contract">)
        expect(type<typeof namedVariable.name>).to_equal(type<"T">)
        expect(type<typeof namedProperty.name>).to_equal(type<"count">)
        expect(type<typeof method.name>).to_equal(type<"run">)
        const overloads = ZsDeclCallSignatures.create(() => [fn])
        expect(type<OwnershipKeys<typeof overloads.def>>).to_equal(type<never>)
    }
)
