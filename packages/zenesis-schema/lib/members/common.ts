import type { ZsMemberKind } from "../core/member-kind"
import type { ZsStructural } from "../core/misc-node"
import type { ZsMonoLike } from "../core/mono-type"
import type { ZsDeclMethod } from "./method"

export type Access = "public" | "protected" | "private"

export interface ZsMemberDef {
    type: ZsMemberKind
}

export type Ref_MemberOf<Kind extends ZsMemberKind = ZsMemberKind> = {
    def: ZsMemberDef & { type: Kind }
}

export type ZsMemberShapeOf<T> = T extends {
    __MEMBER_SHAPE__: infer V
}
    ? V
    : never
