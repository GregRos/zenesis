import { __VALIDATES_LIKE__ } from "../../core/symbols.js"
import { output, z } from "zod"
import type { $ZsTypeDef } from "../../core/bases/schema/zod-type.js"
import { ZsMonoType } from "../../core/bases/schema/mono-type.js"
import type { $ZsMonoLike } from "../../core/bases/constraints.js"
import { ZsTypeKind } from "../../core/type-kind.js"
export class ZsIf<
    ZSubject extends $ZsMonoLike = $ZsMonoLike,
    ZExtends extends $ZsMonoLike = $ZsMonoLike,
    Then extends $ZsMonoLike = $ZsMonoLike,
    Else extends $ZsMonoLike = $ZsMonoLike
> extends ZsMonoType<output<Then> | output<Else>, ZsIfDef<ZSubject, ZExtends, Then, Else>> {
    protected [__VALIDATES_LIKE__]() {
        return this.def.true.or(this.def.false)
    }

    extends<ZExtends extends $ZsMonoLike>(
        extends_: () => ZExtends
    ): ZsIf<ZSubject, ZExtends, Then, Else> {
        return new ZsIf({
            ...this.def,
            extends: extends_()
        })
    }

    true<ZThen extends $ZsMonoLike>(then: () => ZThen): ZsIf<ZSubject, ZExtends, ZThen, Else> {
        return new ZsIf({
            ...this.def,
            true: then()
        })
    }

    false<ZElse extends $ZsMonoLike>(else_: ZElse): ZsIf<ZSubject, ZExtends, Then, ZElse> {
        return new ZsIf({
            ...this.def,
            false: else_
        })
    }

    static create<ZSubject extends $ZsMonoLike>(subject: ZSubject): ZsConditionalExtends<ZSubject> {
        return new ZsIf({
            zsType: ZsTypeKind.ZsIf,
            subject: subject,
            extends: z.unknown(),
            true: z.never(),
            false: z.never()
        })
    }
}

export interface ZsIfDef<
    ZSubject extends $ZsMonoLike,
    ZExtends extends $ZsMonoLike,
    ZThen extends $ZsMonoLike,
    ZElse extends $ZsMonoLike
> extends $ZsTypeDef {
    zsType: ZsTypeKind.ZsIf
    subject: ZSubject
    extends: ZExtends
    true: ZThen
    false: ZElse
}

export interface ZsConditionalExtends<ZWhat extends $ZsMonoLike> {
    extends<ZExtends extends $ZsMonoLike>(
        extends_: () => ZExtends
    ): ZsConditionalThen<ZWhat, ZExtends>
}

export interface ZsConditionalThen<ZWhat extends $ZsMonoLike, ZExtends extends $ZsMonoLike> {
    true<ZThen extends $ZsMonoLike>(then: () => ZThen): ZsConditionalElse<ZWhat, ZExtends, ZThen>
}

export interface ZsConditionalElse<
    ZWhat extends $ZsMonoLike,
    ZExtends extends $ZsMonoLike,
    ZThen extends $ZsMonoLike
> {
    false<ZElse extends $ZsMonoLike>(else_: ZElse): ZsIf<ZWhat, ZExtends, ZThen, ZElse>
}
