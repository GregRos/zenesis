import { ZsModuleKind } from "../core/type-kind"

export interface ZsModuleDef {
    readonly moduleName: ZsModuleKind
    readonly name: string
}

export abstract class ZsModule<ZDef extends ZsModuleDef> {
    constructor(readonly def: ZDef) {}

    get name() {
        return this.def.name
    }
}
