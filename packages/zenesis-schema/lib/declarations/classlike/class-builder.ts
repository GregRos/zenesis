import { ZodOptional } from "zod"
import { AnyZodTuple, ZsShapedRef, SchemaOf } from "../../core/types"
import { ZsMonoLike } from "../../core/mono-type"
import { ZsDeclCallSignatures } from "../../members/call-signatures"
import { ZsThis } from "../../expressions/this"
import { ZsDeclConstructor } from "../../members/constructor"
import { ZsImplements } from "../../members/implements"
import { ZsIndexer, type ZsIndexerKeyType } from "../../members/indexer"
import { ZsDeclProperty } from "../../members/property"
import { ZsDeclMethod } from "../../members/method"
import {
    ZsClassTypeLike,
    type ZsDeclarableTypeLike,
    type ZsFunctionLike
} from "../../utils/unions"

export class ClasslikeContext<Self extends ZsClassTypeLike> {
    constructor(readonly self: Self) {}
    get this() {
        return ZsThis.create()
    }

    Property<Name extends string, Type extends SchemaOf>(
        name: Name,
        type: Type
    ) {
        return ZsDeclProperty.create(this.self, name, type)
    }

    Method<Name extends string, Func extends ZsFunctionLike>(
        name: Name,
        func: Func | Func[]
    ) {
        return ZsDeclMethod.create(
            this.self,
            name,
            Array.isArray(func) ? func : [func]
        )
    }

    Indexer<Key extends ZsIndexerKeyType, Value extends ZsMonoLike>(
        keyType: Key,
        valueType: Value
    ): ZsIndexer<Key, Value> {
        return ZsIndexer.create(keyType, valueType)
    }
}

export class TypeAliasContext<Self extends ZsDeclarableTypeLike> {
    constructor(readonly self: Self) {}
}

export class ClassContext<
    Self extends ZsClassTypeLike
> extends ClasslikeContext<Self> {
    AutoImplements<ZShaped extends ZsShapedRef>(
        type: ZShaped
    ): ZsImplements<ZShaped["shape"]> {
        return ZsImplements.create(type, "auto implement")
    }

    Constructor<ZTuple extends AnyZodTuple>(params: ZTuple) {
        return ZsDeclConstructor.create(params)
    }
}

export class InterfaceContext<
    Self extends ZsClassTypeLike
> extends ClasslikeContext<Self> {
    Extends<ZShaped extends ZsShapedRef>(
        type: ZShaped
    ): ZsImplements<ZShaped["shape"]> {
        return ZsImplements.create(type, "extend")
    }
}
