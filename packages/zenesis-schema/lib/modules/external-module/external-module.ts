import { ZsModuleKind } from "../kinds.js"
import { ZsStruct, type ZsStructDef } from "../../core/bases/struct.js"
import { ZsExternalImport } from "./external-import.js"

export interface ZsExternalModuleDef<Name extends string = string> extends ZsStructDef {
    zsType: ZsModuleKind.External
    name: Name
}

export class ZsExternalModule<Name extends string = string> extends ZsStruct<
    ZsExternalModuleDef<Name>
> {
    get name() {
        return this.def.name
    }

    import<Shape = any>(name: string) {
        return ZsExternalImport.create<Shape>(name, this)
    }

    static create<Name extends string>(name: Name) {
        return new ZsExternalModule<Name>({
            zsType: ZsModuleKind.External,
            name
        })
    }
}
