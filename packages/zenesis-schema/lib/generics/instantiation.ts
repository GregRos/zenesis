import { ZsMonoType, type ZsMonoLike } from "../core/mono-type.js"
import { ZsExternalImport } from "../containers/foreign-import.js"
import type { ZsMakable } from "../utils/unions.js"
import type { ZsGeneric } from "./generic.js"
import { ZsTypeKind } from "../core/type-kind.js"
import type { ZsShapedRef, ZsTypeDef } from "../core/types.js"
import type { z } from "zod"

export interface ZsInstantiationDef<
    ZInner extends ZsMakable,
    ZTypeArgs extends [ZsMonoLike, ...ZsMonoLike[]]
> extends ZsTypeDef {
    type: ZsTypeKind.ZsInstantiation
    generic: ZInner
    typeArgs: ZTypeArgs
}

type getMakeResult<T extends ZsMakable> =
    T extends ZsGeneric<infer R> ? R : T extends ZsExternalImport ? T : never

type getMakeOutput<T extends ZsMakable> =
    T extends ZsGeneric<infer R>
        ? z.output<R>
        : T extends ZsExternalImport<infer R>
          ? R
          : never

export class ZsInstantiation<
    ZInner extends ZsMakable = ZsMakable,
    ZTypeArgs extends [ZsMonoLike, ...ZsMonoLike[]] = [
        ZsMonoLike,
        ...ZsMonoLike[]
    ]
> extends ZsMonoType<
    getMakeOutput<ZInner>,
    ZsInstantiationDef<ZInner, ZTypeArgs>
> {
    get actsLike(): getMakeResult<ZInner> {
        const generic = this.def.generic
        return (
            generic instanceof ZsExternalImport
                ? generic
                : generic.def.innerType
        ) as getMakeResult<ZInner>
    }

    get shape(): getMakeResult<ZInner> extends { shape: infer Shape }
        ? Shape
        : undefined {
        const inner = this.actsLike
        if (!("shape" in inner)) {
            throw new Error("Instantiation target has no shape")
        }
        return inner.shape as typeof this.shape
    }

    get body(): getMakeResult<ZInner> extends { body: infer Body }
        ? Body
        : undefined {
        const inner = this.actsLike
        if (!("body" in inner)) {
            throw new Error("Instantiation target has no body")
        }
        return inner.body as typeof this.body
    }

    static create<
        ZType extends ZsMakable,
        ZTypeArgs extends [ZsMonoLike, ...ZsMonoLike[]]
    >(generic: ZType, typeArgs: ZTypeArgs): ZsInstantiation<ZType, ZTypeArgs> {
        return new ZsInstantiation({
            type: ZsTypeKind.ZsInstantiation,
            generic,
            typeArgs
        })
    }
}

export type ZsShapedInstantiation<ShapedRef extends ZsShapedRef> = ZsShapedRef<
    ShapedRef["shape"]
> & {
    readonly def: ZsInstantiationDef<ZsMakable, [ZsMonoLike, ...ZsMonoLike[]]>
    readonly type: ZsTypeKind.ZsInstantiation
}
