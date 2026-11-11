import type { ZsMonoLike } from "../core/mono-type.js"
import { ZsRefKind } from "../core/ref-kind.js"
import {
    ZsReferenceDef,
    ZsReferenceInput,
    createReference
} from "../core/reference.js"
import { ZsMakeResultType } from "../utils/unions.js"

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
