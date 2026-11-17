import { ZsModuleKind } from "../../core/type-kind.js"
import type { ZsModuleDeclaration } from "../core/struct.js"
import { ZsModuleBody, type ZsModuleScope } from "./module-body.js"

export interface ZsFileDef<Exports extends ZsModuleDeclaration> {
    readonly zsType: ZsModuleKind.File
    readonly name: string
    readonly body: ZsModuleBody<Exports>
}

export class ZsFile<Exports extends ZsModuleDeclaration = ZsModuleDeclaration> {
    constructor(readonly def: ZsFileDef<Exports>) {}

    get name() {
        return this.def.name
    }

    get body() {
        return this.def.body
    }

    get proxy() {
        return this.body.proxy(this)
    }

    static create<Exports extends ZsModuleDeclaration>(
        name: string,
        body: ZsModuleScope<Exports>
    ) {
        return new ZsFile({
            zsType: ZsModuleKind.File,
            name,
            body: ZsModuleBody.create(body)
        })
    }
}
