import { ZsModuleKind } from "../_new_2/modules/kinds.js"

export interface ZsModuleDef<Kind extends ZsModuleKind = ZsModuleKind> {
    readonly zsType: Kind
    readonly name: string
}

export abstract class ZsModule<ZDef extends ZsModuleDef = ZsModuleDef> {
    constructor(readonly def: ZDef) {}

    get name() {
        return this.def.name
    }
}
