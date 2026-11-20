import { doddlify } from "doddle"
import type { output } from "zod"
import { ZsMonoType, type ZsMonoLike } from "../../../core/mono-type.js"
import { type ZsDeclarationDef } from "../../base.js"
import { bindProducer } from "../../owner.js"
import { ZsTypeAliasBuilder } from "./builder.js"
import type { TypeAliasProducer, ZsTypeAliasAttrs } from "./shared.js"

export interface ZsTypeAliasDef<
    Name extends string = string,
    Type extends ZsMonoLike = ZsMonoLike
> extends ZsDeclarationDef,
        ZsTypeAliasAttrs<Type> {
    name: Name
}

export class ZsTypeAlias<
    Name extends string = string,
    Type extends ZsMonoLike = ZsMonoLike
> extends ZsMonoType<
    output<Type>,
    ZsTypeAliasDef<Name, Type> & { type: "custom" }
> {
    @doddlify
    get actsLike() {
        return bindProducer(this.def.definition, this.def.owner).call(
            this.def,
            this
        )
    }

    static create<Type extends ZsMonoLike>(
        definition: TypeAliasProducer<Type>
    ) {
        return new ZsTypeAliasBuilder<Type>({ definition })
    }
}