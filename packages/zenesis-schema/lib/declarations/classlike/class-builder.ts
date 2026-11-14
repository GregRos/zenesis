import { ZodOptional } from "zod"
import { AnyZodTuple, ZsShapedRef } from "../../core/types.js"
import { ZsMonoLike } from "../../core/mono-type.js"
import { ZsDeclCallSignatures } from "../../members/call-signatures.js"
import { ZsThis } from "../../expressions/this.js"
import { ZsDeclConstructor } from "../../members/constructor.js"
import { ZsImplements } from "../../members/implements.js"
import { ZsIndexer, type ZsIndexerKeyType } from "../../members/indexer.js"
import { ZsDeclProperty } from "../../members/property.js"
import { ZsDeclMethod } from "../../members/method.js"
import {
    ZsClassTypeLike,
    type ZsDeclarableType,
    type ZsDeclarableTypeLike,
    type ZsFunctionLike,
    type ZsGeneralizableType
} from "../../utils/unions.js"
import type { ZsShapedInstantiation } from "../../generics/instantiation.js"

export class ClasslikeContext<Self extends ZsClassTypeLike> {
    constructor(readonly self: Self) {}
    get this() {
        return ZsThis.create()
    }

    Property<Name extends string, Type extends ZsMonoLike>(
        name: Name,
        type: Type
    ) {
        return ZsDeclProperty.create(name, type)
    }

    Method<Name extends string, Func extends ZsFunctionLike>(
        name: Name,
        func: Func | Func[]
    ) {
        return ZsDeclMethod.create(name, Array.isArray(func) ? func : [func])
    }

    Indexer<Key extends PropertyKey, Value extends ZsMonoLike>(
        keyType: ZsMonoLike<Key>,
        valueType: Value
    ): ZsIndexer<typeof keyType, Value> {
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
        type: ZShaped | ZsShapedInstantiation<ZShaped>
    ): ZsImplements<ZShaped> {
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
        type: ZShaped | ZsShapedInstantiation<ZShaped>
    ): ZsImplements<ZShaped> {
        return ZsImplements.create(type, "extend")
    }
}
