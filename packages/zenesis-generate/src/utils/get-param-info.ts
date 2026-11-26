import type { GlobalMeta } from "zod/v4/core"

const funParamRegex = /^(?<name>[\w_]+)(?:[:,| -]\s*(?<description>.*))?$/

export interface FunParamInfo {
    name: string
    description?: string
}

function genParamName(index: number) {
    return `arg${index}`
}

export function getParamInfo(
    index: number,
    metadata: GlobalMeta | undefined
): FunParamInfo {
    const { name, description } = metadata ?? {}
    if (name !== undefined) {
        if (typeof name !== "string") {
            throw new TypeError("Parameter metadata name must be a string")
        }
        return { name, description }
    }
    const defaultName = genParamName(index)
    if (!description) {
        return { name: defaultName, description: undefined }
    }
    const match = funParamRegex.exec(description)?.groups
    if (!match) {
        return { name: defaultName, description }
    }
    return { name: match.name, description: match.description }
}
