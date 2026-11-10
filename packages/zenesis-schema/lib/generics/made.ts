import type { ZsMonoLike } from "../core/mono-type"
import { ZsRefKind } from "../core/ref-kind"
import {
    ZsReferenceDef,
    ZsReferenceInput,
    createReference
} from "../core/reference"
import { ZsMakeResultType } from "../utils/unions"

export interface ZsInstantiatedDef<Ref extends ZsMakeResultType>
    extends ZsReferenceDef<Ref> {
    readonly typeArgs: [ZsMonoLike, ...ZsMonoLike[]]
}

export type ZsInstantiated<Ref extends ZsMakeResultType> = Ref &
    ZsInstantiatedDef<Ref>

export function createInstantiation<Ref extends ZsMakeResultType>(
    def: ZsReferenceInput<ZsInstantiatedDef<Ref>>
): ZsInstantiated<Ref> {
    return createReference(ZsRefKind.Instantiation, def)
}
