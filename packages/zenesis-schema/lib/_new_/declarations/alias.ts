import { doddle } from "doddle"
import type { z } from "zod"
import type { ZsMonoLike } from "../../core/mono-type.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import { OriginContextTracker, type ZsOwner } from "../core/owner.js"
import {
    ZsStructType,
    type ZsDeclaredSelf,
    type ZsTypeSelfref
} from "../core/struct.js"
import { TypeAliasContext } from "./classlike/class-builder.js"

export interface ZsTypeAliasDef<
    Type extends ZsMonoLike,
    Self extends ZsDeclaredSelf
> {
    readonly zsType: ZsTypeKind.TypeAlias
    readonly definition: Type | ((this: TypeAliasContext<Self>) => Type)
}

export class ZsTypeAlias<
    Type extends ZsMonoLike = ZsMonoLike,
    Self extends ZsDeclaredSelf = ZsDeclaredSelf
> extends ZsStructType<z.output<Type>, undefined, ZsTypeAliasDef<Type, Self>> {
    static create<
        Type extends ZsMonoLike,
        Self extends ZsDeclaredSelf = ZsTypeSelfref<ZsTypeAlias>
    >(definition: Type | ((this: TypeAliasContext<Self>) => Type)) {
        return new ZsTypeAlias({ zsType: ZsTypeKind.TypeAlias, definition })
    }

    _bind(self: ZsDeclaredSelf, owner: ZsOwner) {
        const context = new TypeAliasContext(self as Self)
        const definition = this.def.definition
        const schema = doddle(() =>
            OriginContextTracker.run(owner, () =>
                typeof definition === "function"
                    ? definition.call(context)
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
