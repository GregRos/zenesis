import { doddle } from "doddle"
import { output } from "zod"
import { Ref_SchemaDefOf as ZodTypeAny, ZsTypeDef } from "../core/types"
import { ZsModuleDeclKind } from "../core/declaration-kind"
import { ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"

export interface ZsTypeAliasDef<Name extends string, Type extends ZodTypeAny>
    extends ZsTypeDef {
    name: Name
    declType: ZsModuleDeclKind.TypeAlias
    type: ZsTypeKind.ZsTypeAlias
    definition: () => Type
}

export class ZsTypeAlias<
    Name extends string = string,
    Instance extends ZodTypeAny = ZodTypeAny
> extends ZsMonoType<output<Instance>, ZsTypeAliasDef<Name, Instance>> {
    readonly name = this.def.name
    get actsLike() {
        return this.def.definition()
    }

    readonly declaration = "alias"
    static create<Name extends string, T extends ZodTypeAny>(
        name: Name,
        definition: () => T
    ) {
        return new ZsTypeAlias({
            declType: ZsModuleDeclKind.TypeAlias,
            type: ZsTypeKind.ZsTypeAlias,
            name,
            definition: doddle(definition).pull as () => T
        })
    }
}
