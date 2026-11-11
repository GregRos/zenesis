import { ZsRefKind } from "../core/ref-kind.js"
import {
    ZsReferenceDef,
    ZsReferenceInput,
    createReference
} from "../core/reference.js"
import { ZsGeneric } from "../generics/generic.js"
import { ZsTypeVars } from "../generics/type-var.js"
import { ZsGeneralizableType } from "../utils/unions.js"

export interface ZsGenericSelfrefDef<
    Instance extends ZsGeneralizableType,
    Vars extends ZsTypeVars
> extends ZsReferenceDef<ZsGeneric<Instance, Vars>> {
    readonly vars: Vars
}

export type ZsGenericSelfref<
    Instance extends ZsGeneralizableType = ZsGeneralizableType,
    Vars extends ZsTypeVars = ZsTypeVars
> = ZsGeneric<Instance, Vars> & ZsGenericSelfrefDef<Instance, Vars>

export function createGenericSelfref<
    Instance extends ZsGeneralizableType,
    Vars extends ZsTypeVars
>(
    def: ZsReferenceInput<ZsGenericSelfrefDef<Instance, Vars>>
): ZsGenericSelfref<Instance, Vars> {
    return createReference(ZsRefKind.GenericSelfRef, def)
}
