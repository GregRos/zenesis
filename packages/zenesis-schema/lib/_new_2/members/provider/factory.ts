import type { ZsMonoLike } from "../../../core/mono-type.js"
import type { AnyZodTuple, ZsOverloads } from "../../../core/types.js"
import { ZsMethodBuilder } from "../method/builder.js"
import { ZsPropertyBuilder } from "../property/builder.js"
import { ZsCallBuilder } from "../call/builder.js"
import { ZsConstructBuilder } from "../construct/builder.js"
import { ZsConstructorBuilder } from "../constructor/builder.js"
import { ZsIndexerBuilder } from "../indexer/builder.js"
import type { $PropertyKey } from "../indexer/builder.js"

export class MemberFactory<Self> {
    constructor(readonly self: Self) {}
    method<Overloads extends ZsOverloads>(overloads: Overloads) {
        return ZsMethodBuilder.create(overloads)
    }
    property<Type extends ZsMonoLike>(type: Type) {
        return ZsPropertyBuilder.create(type)
    }
    indexer<Key extends $PropertyKey, Value extends ZsMonoLike>(
        key: Key,
        value: Value
    ) {
        return ZsIndexerBuilder.create(key, value)
    }
    call<Overloads extends ZsOverloads>(overloads: Overloads) {
        return ZsCallBuilder.create(overloads)
    }
    construct<Overloads extends ZsOverloads>(overloads: Overloads) {
        return ZsConstructBuilder.create(overloads)
    }
    classConstructor<Args extends AnyZodTuple>(args: Args) {
        return ZsConstructorBuilder.create(args)
    }
}
