import { TypeOf } from "zod"
import {
    ZodKindedAny,
    ZodKindedAny as ZodTypeAny,
    ZsTypeDef
} from "../core/types"
import { ZsMonoLike, ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"

export interface ZsMappedKeyRefDef<In extends ZsMonoLike<any>>
    extends ZsTypeDef {
    type: ZsTypeKind.ZsMappingKeyRef
    name: string
    in: In
}

export class ZsMappedKeyRef<
    ZIn extends ZodTypeAny = ZodKindedAny
> extends ZsMonoType<TypeOf<ZIn>, ZsMappedKeyRefDef<ZIn>> {
    readonly actsLike = this._def.in
    readonly declaration = "mappingVar"
    readonly name = this._def.name
    static create<In extends ZodTypeAny>(name: string, in_: In) {
        return new ZsMappedKeyRef<In>({
            type: ZsTypeKind.ZsMappingKeyRef,
            name,
            in: in_
        })
    }
}
