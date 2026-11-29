import { $ZsMonoLike, getZsType } from "@zenesis/schema"
import { QuestionToken, ReadonlyKeyword } from "@typescript/native/ast"
import { getOptional, getReadonly } from "./tokens.js"
import { z } from "zod"

export interface ExtractedType {
    innerType: $ZsMonoLike
    readonly?: ReadonlyKeyword
    optional?: QuestionToken /**
     * True when an extracted optional wrapper was `.optional()` rather than `.exactOptional()`. Zod
     * types such a property as `key?: T | undefined`, so the emitted type needs the `| undefined`
     * too; an exact optional is just `key?: T`.
     */
    addsUndefined: boolean
}

/** `.exactOptional()` shares `def.type === "optional"` with `.optional()`; only its traits differ. */
function isExactOptional(node: $ZsMonoLike) {
    return node._zod.traits.has("$ZodExactOptional")
}
type ExtractableType = "optional" | "readonly"
export function extractModifiers(
    typeWithModifiers: $ZsMonoLike,
    ...modifierTypes: ExtractableType[]
) {
    const onlyTypes = new Set(modifierTypes)
    const extracted: ExtractedType = { addsUndefined: false } as ExtractedType

    const nodes: $ZsMonoLike[] = []
    for (
        let node = typeWithModifiers;
        node;
        node = "innerType" in node.def && (node.def.innerType as any)
    ) {
        nodes.push(node)
    }
    for (const node of nodes) {
        if (getZsType(node) === "optional" && onlyTypes.has("optional")) {
            extracted.optional = getOptional("normal")
            extracted.addsUndefined ||= !isExactOptional(node)
        } else if (getZsType(node) === "readonly" && onlyTypes.has("readonly")) {
            extracted.readonly = getReadonly("normal")
        } else {
            extracted.innerType = node
            break
        }
    }
    return extracted
}
