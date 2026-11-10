import type { ZsMemberNode } from "@lib/core/misc-node"
import type { ZsMonoLike } from "@lib/core/mono-type"
import type { ZsMemberShapeOf } from "@lib/members/common"
import type { ZsMemberDef } from "@lib/members/common"
import type { Type_Ref } from "declare-it"
import type { z } from "zod"

export function zs_type_of<ZType extends ZsMonoLike>(schema: ZType) {
    return null! as Type_Ref<z.output<ZType>>
}

export function zs_member_shape_of<
    ZMember extends ZsMemberNode<unknown, ZsMemberDef>
>(member: ZMember) {
    return null! as Type_Ref<ZsMemberShapeOf<ZMember>>
}
