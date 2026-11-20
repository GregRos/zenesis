import type { ZsClassShaped } from "../../base.js"
import type { ZsMemberShaped } from "../../members/shared.js"
import type { ZsMemberProvider } from "../../members/provider/provider.js"
import type { ZsInterface } from "./interface.js"

export interface ZsInterfaceAttrs<
    Members extends ZsMemberShaped = ZsMemberShaped,
    Extends extends ZsClassShaped[] = ZsClassShaped[]
> {
    members: ZsMemberProvider<ZsInterface, Members>
    extends: Extends
}
