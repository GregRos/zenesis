import type { ZsOwner } from "../../owner.js"

export abstract class DeclarationFactoryBase {
    constructor(protected readonly _owner: ZsOwner) {}
}
