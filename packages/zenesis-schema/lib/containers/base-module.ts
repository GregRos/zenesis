import { ZsModuleKind } from "../core/type-kind"

export interface ZsModuleDef<Kind extends ZsModuleKind = ZsModuleKind> {
    readonly moduleType: Kind
    readonly name: string
}

export abstract class ZsModule<ZDef extends ZsModuleDef> {
    constructor(readonly def: ZDef) {}

    get name() {
        return this.def.name
    }
}
