import { doddle } from "doddle"
import { output } from "zod"
import { declarationIds } from "../core/id-provider.js"
import type { $ZsExportableTypeDef } from "../core/types.js"
import { ZsDeclKind } from "../_new_2/declarations/kinds.js"
import { ZsMonoLike, ZsMonoType } from "../core/mono-type.js"

export interface ZsTypeAliasDef<Name extends string, Type extends ZsMonoLike>
    extends $ZsExportableTypeDef {
    name: Name
    zsType: ZsDeclKind.TypeAlias
    definition: () => Type
}

export class ZsTypeAlias<
    Name extends string = string,
    Instance extends ZsMonoLike = ZsMonoLike
> extends ZsMonoType<output<Instance>, ZsTypeAliasDef<Name, Instance>> {
    readonly name = this.def.name
    get actsLike() {
        return this.def.definition()
    }

    readonly declaration = "alias"
    static create<Name extends string, T extends ZsMonoLike>(
        name: Name,
        definition: () => T
    ) {
        return new ZsTypeAlias({
            id: declarationIds.next(),
            zsType: ZsDeclKind.TypeAlias,
            name,
            definition: doddle(definition).pull as () => T
        })
    }
}
