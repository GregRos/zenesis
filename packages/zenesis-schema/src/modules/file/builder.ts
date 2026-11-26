import { ZsModuleKind } from "../kinds.js"
import { ZsBuilder } from "../../core/bases/struct/builder.js"
import type { ZsOwned } from "../../core/owners/owner.js"
import type { $Has_DeclarationShape } from "../../core/bases/constraints.js"
import type { ZsDeclarationProvider } from "../body/provider/declaration-provider.js"
import type { ZsWorld } from "../../world.js"
import { ZsFile } from "./file.js"
import type { $DeclsShape } from "../../core/bases/constraints.js"

export interface ZsFileAttrs<Decls extends $Has_DeclarationShape> {
    declarations: ZsDeclarationProvider<ZsOwned, Decls>
}

export type $FileName = `${string}.ts`
export class ZsFileBuilder<Decls extends $Has_DeclarationShape> extends ZsBuilder<
    ZsFileAttrs<Decls>
> {
    describe(description: string) {
        return this._withExtras({ description })
    }
    Declare<Name extends $FileName>(
        name: Name,
        owner?: ZsWorld
    ): ZsFile<Name, Decls> & $DeclsShape<Decls> {
        const file = new ZsFile<Name, Decls>({
            ...this._attrs,
            ...this._extras,
            zsType: ZsModuleKind.File,
            name,
            owner: this._requireDefaultOwner(owner)
        })
        return file.proxy
    }
}
