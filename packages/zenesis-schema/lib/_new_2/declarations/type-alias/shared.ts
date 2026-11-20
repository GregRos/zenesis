import type { ZsMonoLike } from "../../../core/mono-type.js"
import type { ZsTypeAlias } from "./type-alias.js"

export type TypeAliasProducer<Type extends ZsMonoLike> = (
    self: ZsTypeAlias
) => Type

export interface ZsTypeAliasAttrs<Type extends ZsMonoLike = ZsMonoLike> {
    definition: TypeAliasProducer<Type>
}
