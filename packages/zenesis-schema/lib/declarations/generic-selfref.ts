import { ZsRefKind } from "../_new_2/core/references.js"
import {
    ZsReferenceDef,
    ZsRefInput,
    createReference
} from "../core/reference.js"
import {
    ZsGeneric,
    type $ZsGenericInstantiationOf,
    type $ZsGenericVarsOf
} from "../generics/generic.js"
import { ZsTypeVars } from "../generics/type-var.js"
import { ZsGeneralizableType } from "../utils/unions.js"

export interface ZsGenericSelfrefDef<Generic extends ZsGeneric>
    extends ZsReferenceDef<Generic> {
    readonly vars: $ZsGenericVarsOf<Generic>
    readonly via: ZsRefKind.SelfRef
}

export type ZsGenericSelfref<Generic extends ZsGeneric> = Generic &
    ZsGenericSelfrefDef<Generic>

export function createGenericSelfref<Generic extends ZsGeneric>(
    def: ZsRefInput<ZsGenericSelfrefDef<Generic>>
): ZsGenericSelfref<Generic> {
    return createReference(ZsRefKind.SelfRef, def)
}
