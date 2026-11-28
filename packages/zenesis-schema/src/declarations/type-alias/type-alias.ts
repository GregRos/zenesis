import { __VALIDATES_LIKE__ } from "../../core/symbols.js"
import { doddlify } from "doddle"
import { ZsDeclKind } from "../kinds.js"
import type { output } from "zod"
import { type $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsOwnedMonoType } from "../../core/bases/schema/mono-type.js"
import type { ZsOwner } from "../../core/owners/owner.js"
import { bindProducer } from "../../core/owners/owner-tracker.js"
import type { ZsDeclarationDef } from "../shared.js"
import { ZsTypeAliasBuilder } from "./builder.js"
import { TypeAliasContext } from "./context.js"
import type { TypeAliasProducer, ZsTypeAliasAttrs } from "./builder.js"

export interface ZsTypeAliasDef<
    Name extends string = string,
    Type extends $ZsMonoLike = $ZsMonoLike
> extends ZsDeclarationDef,
        ZsTypeAliasAttrs<Type> {
    name: Name
    zsType: ZsDeclKind.TypeAlias
}

export class ZsTypeAlias<
    Name extends string = string,
    Type extends $ZsMonoLike = $ZsMonoLike
> extends ZsOwnedMonoType<output<Type>, ZsTypeAliasDef<Name, Type> & { type: "custom" }> {
    @doddlify
    resolveDefinition() {
        return bindProducer(this.def.definition, this.def.owner).call(this.def, new TypeAliasContext(this))
    }
    protected [__VALIDATES_LIKE__]() {
        return this.resolveDefinition()
    }

    get name() {
        return this.def.name
    }

    static create<Type extends $ZsMonoLike>(definition: TypeAliasProducer<Type>, owner?: ZsOwner) {
        return new ZsTypeAliasBuilder<Type>({ definition }, { owner })
    }
}
