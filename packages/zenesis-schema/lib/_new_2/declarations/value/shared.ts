import type { ZsMonoLike } from "../../../core/mono-type.js"

export type ZsValueKind = "const" | "let" | "var" | "function"

export interface ZsValueAttrs<Type extends ZsMonoLike = ZsMonoLike> {
    annotation: Type
    style: ZsValueKind
}
