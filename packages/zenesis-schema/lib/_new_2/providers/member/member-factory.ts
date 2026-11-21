import type { ZsMonoLike } from "../../core/constraints.js"
import type { AnyZodTuple } from "../../core/constraints.js"
import type { ZsOverloads } from "../../members/shared.js"
import { ZsMethod } from "../../members/method/method.js"
import { ZsProperty } from "../../members/property/property.js"
import { ZsCall } from "../../members/call/call.js"
import { ZsConstruct } from "../../members/construct/construct.js"
import { ZsConstructor } from "../../members/constructor/constructor.js"
import { ZsIndexer } from "../../members/indexer/indexer.js"
import type { $PropertyKey } from "../../members/indexer/builder.js"
import type { ZsOwner } from "../../core/owners/owner.js"

export class MemberFactory<Parent> {
    constructor(readonly self: Parent, private readonly _owner: ZsOwner) {}
    method<Overloads extends ZsOverloads>(overloads: Overloads) {
        return ZsMethod.create(overloads, this._owner)
    }
    property<Type extends ZsMonoLike>(type: Type) {
        return ZsProperty.create(type, this._owner).access("public")
    }
    indexer<Key extends $PropertyKey, Value extends ZsMonoLike>(
        key: Key,
        value: Value
    ) {
        return ZsIndexer.create(key, value, this._owner)
    }
    call<Overloads extends ZsOverloads>(overloads: Overloads) {
        return ZsCall.create(overloads, this._owner)
    }
    construct<Overloads extends ZsOverloads>(overloads: Overloads) {
        return ZsConstruct.create(overloads, this._owner)
    }
    classConstructor<Args extends AnyZodTuple>(args: Args) {
        return ZsConstructor.create(args, this._owner)
    }
}
