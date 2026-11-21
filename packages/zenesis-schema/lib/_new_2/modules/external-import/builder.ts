import { z } from "zod"
import type { ZsMonoLike } from "../../../core/mono-type.js"
import { ZsTypeKind } from "../../../core/type-kind.js"
import { ZsBuilder } from "../../core/bases/builder.js"
import type { ZsExternalModule } from "../external-module/external-module.js"
import { ZsExternalImport } from "./external-import.js"

export interface ZsExternalImportAttrs<As = any> {
    schema: ZsMonoLike<As>
}

export class ZsExternalImportBuilder<As = any> extends ZsBuilder<
    ZsExternalImportAttrs<As>
> {
    as<NewAs>() {
        return new ZsExternalImportBuilder<NewAs>(
            { schema: z.custom<NewAs>() },
            this._extras
        )
    }
    describe(description: string) {
        return this._withExtras({ description })
    }
    Declare<Name extends string>(name: Name, owner?: ZsExternalModule) {
        return new ZsExternalImport<Name, As>({
            ...this._attrs,
            ...this._extras,
            zsType: ZsTypeKind.ZsExternalImport,
            name,
            owner: this._requireDefaultOwner(owner)
        })
    }
}
