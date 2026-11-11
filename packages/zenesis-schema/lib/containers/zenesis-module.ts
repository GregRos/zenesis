import { ZsModule, ZsModuleDef } from "./base-module.js"

export abstract class ZsZenesisModule<
    ZDef extends ZsModuleDef = ZsModuleDef
> extends ZsModule<ZDef> {}
