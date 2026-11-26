import type { $Has_Id } from "../constraints.js"

export const REGISTER = Symbol("register")
export interface ZsOwner {
    [REGISTER](thing: any): string
}

export interface ZsOwned extends $Has_Id {
    readonly def: {
        readonly id: string
    }
}

export interface ZsProducerContext<Parent extends ZsOwned = ZsOwned> {
    owner: ZsOwner
    parent: Parent
}

export function isOwner(value: unknown): value is ZsOwner {
    return (
        typeof value === "object" &&
        value !== null &&
        REGISTER in value &&
        typeof (value as any)[REGISTER] === "function"
    )
}
