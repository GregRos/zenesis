import { doddle } from "doddle"
import type { z } from "zod"
import type { ZsMonoLike } from "../../core/mono-type.js"
import { OriginContextTracker, type ZsOwner } from "../core/owner.js"
import {
    ZsStructGeneric,
    type ZsGenericSelfref,
    type ZsTypeBinding
} from "../core/struct.js"
import { ZsGenericTypeKind } from "../core/type-kind.js"
import {
    typeArgsByName,
    type TypeVarRefsByName,
    type ZsTypeVars
} from "../generics/type-vars.js"
import { TypeAliasContext } from "./classlike/class-builder.js"

export interface ZsGenericTypeAliasDef<
    Type extends ZsMonoLike,
    Vars extends ZsTypeVars
> {
    readonly zsType: ZsGenericTypeKind.ZsGenericTypeAlias
    readonly vars: Readonly<Vars>
    readonly definition:
        | Type
        | ((
              this: TypeAliasContext<
                  ZsGenericSelfref<ZsGenericTypeAlias<ZsMonoLike, Vars>>
              >,
              args: TypeVarRefsByName<Vars>
          ) => Type)
}

export class ZsGenericTypeAlias<
    Type extends ZsMonoLike = ZsMonoLike,
    Vars extends ZsTypeVars = ZsTypeVars
> extends ZsStructGeneric<
    z.output<Type>,
    undefined,
    Readonly<Vars>,
    ZsGenericTypeAliasDef<Type, Vars>
> {
    get vars(): Readonly<Vars> {
        return this.def.vars
    }

    static create<Type extends ZsMonoLike, Vars extends ZsTypeVars>(
        vars: Vars,
        definition: ZsGenericTypeAliasDef<Type, Vars>["definition"]
    ) {
        return new ZsGenericTypeAlias<Type, Vars>({
            zsType: ZsGenericTypeKind.ZsGenericTypeAlias,
            vars: Object.freeze([...vars]) as Readonly<Vars>,
            definition
        })
    }

    _bind(
        self: ZsGenericSelfref<this>,
        owner: ZsOwner
    ): ZsTypeBinding<undefined> {
        const context = new TypeAliasContext(self)
        const args = typeArgsByName(this.vars)
        const definition = this.def.definition
        const schema = doddle(() =>
            OriginContextTracker.run(owner, () =>
                typeof definition === "function"
                    ? definition.call(context, args)
                    : definition
            )
        )
        return {
            shape: undefined,
            get schema() {
                return schema.pull()
            }
        }
    }
}
