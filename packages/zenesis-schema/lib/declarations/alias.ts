import { doddle } from "doddle"
import { TypeOf } from "zod"
import { ZodKindedAny as ZodTypeAny, ZsTypeDef } from "../core/types"
import { ZsModuleDeclKind } from "../core/declaration-kind"
import { ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"

export interface ZsTypeAliasDef<Name extends string, Type extends ZodTypeAny>
    extends ZsTypeDef {
    name: Name
    declName: ZsModuleDeclKind.ZsTypeAlias
    type: ZsTypeKind.ZsTypeAlias
    definition: () => Type
}

export class ZsTypeAlias<
    Name extends string = string,
    Instance extends ZodTypeAny = ZodTypeAny
> extends ZsMonoType<TypeOf<Instance>, ZsTypeAliasDef<Name, Instance>> {
    readonly name = this._def.name
    get actsLike() {
        return this._def.definition()
    }

    readonly declaration = "alias"
    static create<Name extends string, T extends ZodTypeAny>(
        name: Name,
        definition: () => T
    ) {
        return new ZsTypeAlias({
            declName: ZsModuleDeclKind.ZsTypeAlias,
            type: ZsTypeKind.ZsTypeAlias,
            name,
            definition: doddle(definition).pull as () => T
        })
    }
}
