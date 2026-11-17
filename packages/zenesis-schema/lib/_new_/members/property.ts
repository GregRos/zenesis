import type { z } from "zod"
import { ZsMemberKind } from "../../core/member-kind.js"
import type { ZsMonoLike } from "../../core/mono-type.js"
import { ZsStructNamedMember } from "../core/struct.js"
import type { Access } from "./common.js"

export interface ZsPropertyDef<Type extends ZsMonoLike> {
    readonly zsType: ZsMemberKind.Property
    readonly innerType: Type
    readonly access?: Access
}

export class ZsProperty<
    Type extends ZsMonoLike = ZsMonoLike
> extends ZsStructNamedMember<z.output<Type>, ZsPropertyDef<Type>> {
    static create<Type extends ZsMonoLike>(type: Type) {
        return new ZsProperty({
            zsType: ZsMemberKind.Property,
            innerType: type
        })
    }

    access(access: Access) {
        return new ZsProperty({ ...this.def, access }, this.owner)
    }
}
