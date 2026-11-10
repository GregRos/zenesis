import { output } from "zod"
import { Ref_SchemaDefOf, ZsTypeDef } from "../core/types"
import { ZsMonoLike, ZsMonoType } from "../core/mono-type"
import { ZsTypeKind } from "../core/type-kind"

export interface ZsMappedKeyRefDef<In extends ZsMonoLike<any>>
    extends ZsTypeDef {
    type: ZsTypeKind.ZsMappingKeyRef
    name: string
    in: In
}

export class ZsMappedKeyRef<
    ZIn extends ZsMonoLike = ZsMonoLike
> extends ZsMonoType<output<ZIn>, ZsMappedKeyRefDef<ZIn>> {
    readonly actsLike = this.def.in
    readonly declaration = "mappingVar"
    readonly name = this.def.name
    static create<In extends ZsMonoLike>(name: string, in_: In) {
        return new ZsMappedKeyRef<In>({
            type: ZsTypeKind.ZsMappingKeyRef,
            name,
            in: in_
        })
    }
}
