import type { z } from "zod"
import { ZsDeclKind } from "../../core/declaration-kind.js"
import type { ZsMonoLike } from "../../core/mono-type.js"
import { ZsValueKind } from "../../declarations/value.js"
import { ZsStructValue } from "../core/struct.js"

export { ZsValueKind } from "../../declarations/value.js"

export interface ZsValueDef<Type extends ZsMonoLike> {
    readonly zsType: ZsDeclKind.Value
    readonly style: ZsValueKind
    readonly annotation: Type
}

export class ZsValue<
    Type extends ZsMonoLike = ZsMonoLike
> extends ZsStructValue<z.output<Type>, ZsValueDef<Type>> {
    get annotation(): Type {
        return this.def.annotation
    }

    static create<Type extends ZsMonoLike>(
        style: ZsValueKind,
        annotation: Type
    ) {
        return new ZsValue({ zsType: ZsDeclKind.Value, style, annotation })
    }
}
