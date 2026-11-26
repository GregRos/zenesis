import type { $Get_MemberShape, $Has_MemberShape, $ZsMonoLike } from "@lib/core/bases/constraints"
import type { Type_Ref } from "declare-it"
import type { z } from "zod"

export function zs_type_of<ZType extends $ZsMonoLike>(schema: ZType) {
    return null! as Type_Ref<z.output<ZType>>
}

export function zs_member_shape_of<ZMember extends $Has_MemberShape>(member: ZMember) {
    return null! as Type_Ref<$Get_MemberShape<ZMember>>
}
