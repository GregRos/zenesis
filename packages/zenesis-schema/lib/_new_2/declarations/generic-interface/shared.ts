import type { ZsTypeVar } from "../../../generics/type-var.js"
import type { ZsClassShaped } from "../../base.js"
import type { ZsMemberShaped } from "../../members/shared.js"
import type { ZsMemberProvider } from "../../members/provider/provider.js"
import type { ZsGenericInterface } from "./generic-interface.js"

export interface ZsGenericInterfaceAttrs<
    Members extends ZsMemberShaped = ZsMemberShaped,
    Extends extends ZsClassShaped[] = ZsClassShaped[],
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> {
    members: ZsMemberProvider<ZsGenericInterface, Members>
    extends: Extends
    vars: Vars
}
