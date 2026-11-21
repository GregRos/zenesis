export interface ZsOwnedDeclaration {
    readonly def: {
        readonly zsType: "declaration"
        readonly id: number
        readonly inner: { readonly def: { readonly zsType: string } }
    }
}

export const REGISTER = Symbol("register")
export interface ZsOwner {
    [REGISTER](thing: any): string
}

export interface ZsParent {
    readonly def: {
        readonly id: string
    }
}

export interface ZsProducerContext<Parent extends ZsParent = ZsParent> {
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
