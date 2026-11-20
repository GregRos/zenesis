import type { ZsMonoLike } from "../../../core/mono-type.js"
import type { $SchemaSubtypeOf } from "../../../core/operators.js"
import type { Mutability } from "../shared.js"

export type $PropertyKey = $SchemaSubtypeOf<ZsMonoLike<PropertyKey>>

export interface ZsIndexerAttrs<
    Key extends $PropertyKey = $PropertyKey,
    Value extends ZsMonoLike = ZsMonoLike,
    Readonly extends Mutability = Mutability
> {
    key: Key
    value: Value
    readonly: Readonly
}
