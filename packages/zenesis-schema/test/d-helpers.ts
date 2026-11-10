import type { ZsStructural } from "@lib/core/misc-node"
import type { ZsMonoLike } from "@lib/core/mono-type"
import type { ZsMemberShapeOf } from "@lib/members/common"

export function zs_type_of<ZType extends ZsMonoLike | ZsStructural>(
    schema: ZType
): ZType extends ZsMonoLike
    ? ZType
    : ZType extends ZsStructural
      ? ZsMemberShapeOf<ZType>
      : never
