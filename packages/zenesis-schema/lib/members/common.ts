import type { ZsMemberKind } from "../_new_2/members/kinds.js"
import type { ZsStructural } from "../core/misc-node.js"
import type { ZsMonoLike } from "../core/mono-type.js"
import type { ZsDeclMethod } from "./method.js"

export type { Access } from "../_new_2/members/shared.js"

export interface ZsMemberDef {
    zsType: ZsMemberKind
}

export type Ref_MemberOf<Kind extends ZsMemberKind = ZsMemberKind> = {
    def: ZsMemberDef & { zsType: Kind }
}

export type ZsMemberShapeOf<T> = T extends {
    __MEMBER_SHAPE__: infer V
}
    ? V
    : never
