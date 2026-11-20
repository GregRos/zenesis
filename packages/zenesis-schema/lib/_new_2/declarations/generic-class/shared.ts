import type { ZsTypeVar } from "../../../generics/type-var.js"
import type { ZsClassShaped } from "../../base.js"
import type { ZsMemberShaped } from "../../members/shared.js"
import type { ZsMemberProvider } from "../../members/provider/provider.js"
import type { ZsGenericClass } from "./generic-class.js"

export interface ZsGenericClassAttrs<
    Members extends ZsMemberShaped = ZsMemberShaped,
    Abstract extends boolean = boolean,
    Parent extends ZsClassShaped | null = ZsClassShaped | null,
    Vars extends ZsTypeVar[] = ZsTypeVar[]
> {
    members: ZsMemberProvider<ZsGenericClass, Members>
    abstract: Abstract
    parent: Parent
    vars: Vars
}
