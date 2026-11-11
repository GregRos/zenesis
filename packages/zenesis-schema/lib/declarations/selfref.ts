import { ZsRefKind } from "../core/ref-kind.js"
import {
    ZsReferenceDef,
    ZsReferenceInput,
    createReference
} from "../core/reference.js"
import { ZsModuleDeclarableType } from "../utils/unions.js"

export interface ZsSelfrefDef<Referenced extends ZsModuleDeclarableType>
    extends ZsReferenceDef<Referenced> {
    readonly via: ZsRefKind.SelfRef
}
export type ZsTypeSelfref<
    Referenced extends ZsModuleDeclarableType = ZsModuleDeclarableType
> = Referenced & ZsSelfrefDef<Referenced>

export function createSelfref<As extends ZsModuleDeclarableType>(
    def: ZsReferenceInput<ZsSelfrefDef<As>>
): ZsTypeSelfref<As> {
    return createReference(ZsRefKind.SelfRef, def)
}
