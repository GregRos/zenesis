import type { AnyZodTuple } from "../../../core/types.js"
import type { ZsMonoLike } from "../../../core/mono-type.js"
import { ZsThis } from "../../../expressions/this.js"
import type { ZsDeclaredSelf } from "../../core/struct.js"
import { ZsProperty } from "../../members/property.js"
import { ZsMethod } from "../../members/method.js"
import { ZsIndexer } from "../../members/indexer.js"
import { ZsImplements } from "../../members/implements.js"
import { ZsConstructor } from "../../members/constructor.js"
import { ZsCall } from "../../members/call-signatures.js"
import { ZsConstruct } from "../../members/construct-signature.js"
import type {
    ZsFunctionLike,
    ZsOverloads,
    ZsShapedType
} from "../../members/common.js"

export class TypeAliasContext<Self extends ZsDeclaredSelf = ZsDeclaredSelf> {
    constructor(readonly self: Self) {}
}

export class ClasslikeContext<
    Self extends ZsDeclaredSelf = ZsDeclaredSelf
> extends TypeAliasContext<Self> {
    get this() {
        return ZsThis.create()
    }

    property<Type extends ZsMonoLike>(type: Type) {
        return ZsProperty.create(type)
    }

    method<Function extends ZsFunctionLike>(
        overload: Function
    ): ZsMethod<readonly [Function]>
    method<const Overloads extends ZsOverloads>(
        overloads: Overloads
    ): ZsMethod<Readonly<Overloads>>
    method(overloads: ZsFunctionLike | ZsOverloads): ZsMethod {
        return "def" in overloads
            ? ZsMethod.create(overloads)
            : ZsMethod.create(overloads)
    }

    indexer<Key extends ZsMonoLike<PropertyKey>, Value extends ZsMonoLike>(
        keyType: Key,
        valueType: Value
    ) {
        return ZsIndexer.create(keyType, valueType)
    }
}

export class ClassContext<
    Self extends ZsDeclaredSelf = ZsDeclaredSelf
> extends ClasslikeContext<Self> {
    implements<Type extends ZsShapedType>(type: Type) {
        return ZsImplements.create(type, "implements")
    }

    constructorSignature<Args extends AnyZodTuple>(args: Args) {
        return ZsConstructor.create(args)
    }
}

export class InterfaceContext<
    Self extends ZsDeclaredSelf = ZsDeclaredSelf
> extends ClasslikeContext<Self> {
    extends<Type extends ZsShapedType>(type: Type) {
        return ZsImplements.create(type, "extends")
    }

    call<const Overloads extends ZsOverloads>(overloads: Overloads) {
        return ZsCall.create(overloads)
    }

    construct<const Overloads extends ZsOverloads>(overloads: Overloads) {
        return ZsConstruct.create(overloads)
    }
}
