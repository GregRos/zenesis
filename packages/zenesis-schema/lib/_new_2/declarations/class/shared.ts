import type { ZsClassShaped } from "../../base.js"
import type { ZsMemberShaped } from "../../members/shared.js"
import type { ZsMemberProvider } from "../../members/provider/provider.js"
import type { ZsClass } from "./class.js"

export interface ZsClassAttrs<
    Members extends ZsMemberShaped = ZsMemberShaped,
    Abstract extends boolean = boolean,
    Parent extends ZsClassShaped | null = ZsClassShaped | null
> {
    members: ZsMemberProvider<ZsClass, Members>
    abstract: Abstract
    parent: Parent
}
