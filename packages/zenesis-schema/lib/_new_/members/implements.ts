import type { z } from "zod"
import { ZsMemberKind } from "../../core/member-kind.js"
import { ZsStructMember } from "../core/struct.js"
import type { ZsShapedType } from "./common.js"

export interface ZsImplementsDef<Type extends ZsShapedType> {
    readonly zsType: ZsMemberKind.Implements
    readonly kind: "implements" | "extends"
    readonly implemented: Type
}

export class ZsImplements<
    Type extends ZsShapedType = ZsShapedType
> extends ZsStructMember<z.output<Type>, ZsImplementsDef<Type>, false> {
    get shape(): Type["shape"] {
        return this.def.implemented.shape
    }

    static create<Type extends ZsShapedType>(
        implemented: Type,
        kind: "implements" | "extends"
    ) {
        return new ZsImplements({
            zsType: ZsMemberKind.Implements,
            implemented,
            kind
        })
    }
}
