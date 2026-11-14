import { output } from "zod"
import { declarationIds } from "../core/id-provider.js"
import { ZsDeclarableTypeDef } from "../core/types.js"
import { ZsMonoLike, ZsMonoType } from "../core/mono-type.js"
import { ZsTypeKind } from "../core/type-kind.js"

export interface ZsMappedKeyRefDef<In extends ZsMonoLike<any>>
    extends ZsDeclarableTypeDef {
    zsType: ZsTypeKind.ZsMappingKeyRef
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
            id: declarationIds.next(),
            zsType: ZsTypeKind.ZsMappingKeyRef,
            name,
            in: in_
        })
    }
}
