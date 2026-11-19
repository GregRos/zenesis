import { doddle } from "doddle"
import type { z } from "zod"
import type { ZsMonoLike } from "../../core/mono-type.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import { OriginContextTracker, type ZsOwner } from "../core/owner.js"
import {
    ZsStructType,
    type ZsTypeBinding,
    type ZsTypeSelfref
} from "../core/struct.js"
import { TypeAliasContext } from "./classlike/class-builder.js"

export interface ZsTypeAliasDef<Type extends ZsMonoLike> {
    readonly zsType: ZsTypeKind.TypeAlias
    readonly definition:
        | Type
        | ((this: TypeAliasContext<ZsTypeSelfref<ZsTypeAlias>>) => Type)
}

export class ZsTypeAlias<
    Type extends ZsMonoLike = ZsMonoLike
> extends ZsStructType<z.output<Type>, undefined, ZsTypeAliasDef<Type>> {
    static create<Type extends ZsMonoLike>(
        definition:
            | Type
            | ((this: TypeAliasContext<ZsTypeSelfref<ZsTypeAlias>>) => Type)
    ) {
        return new ZsTypeAlias({ zsType: ZsTypeKind.TypeAlias, definition })
    }

    _bind(self: ZsTypeSelfref<this>, owner: ZsOwner): ZsTypeBinding<undefined> {
        const context = new TypeAliasContext(self)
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
