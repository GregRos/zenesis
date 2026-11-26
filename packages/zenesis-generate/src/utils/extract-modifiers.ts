import { $ZsMonoLike, getZsType } from "@zenesis/schema"
import { QuestionToken, ReadonlyKeyword } from "@typescript/native/ast"
import { getOptional, getReadonly } from "./tokens.js"
import { z } from "zod"

export interface ExtractedType {
    innerType: $ZsMonoLike
    readonly?: ReadonlyKeyword
    optional?: QuestionToken
}
type ExtractableType = "optional" | "readonly"
export function extractModifiers(
    typeWithModifiers: $ZsMonoLike,
    ...modifierTypes: ExtractableType[]
) {
    const onlyTypes = new Set(modifierTypes)
    const extracted: ExtractedType = {} as any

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
        } else if (
            getZsType(node) === "readonly" &&
            onlyTypes.has("readonly")
        ) {
            extracted.readonly = getReadonly("normal")
        } else {
            extracted.innerType = node
            break
        }
    }
    return extracted
}
