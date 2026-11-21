import { ZsModuleKind } from "../../../core/type-kind.js"
import { ZsBuilder } from "../../core/bases/builder.js"
import type { ZsWorld } from "../../world.js"
import { ZsExternalModule } from "./external-module.js"

export class ZsExternalModuleBuilder extends ZsBuilder<{}> {
    describe(description: string) {
        return this._withExtras({ description })
    }
    Declare<Name extends string>(name: Name, owner?: ZsWorld) {
        return new ZsExternalModule<Name>({
            ...this._extras,
            zsType: ZsModuleKind.External,
            name,
            owner: this._requireDefaultOwner(owner)
        })
    }
}
