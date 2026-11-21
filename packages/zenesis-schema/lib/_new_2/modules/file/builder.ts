import { ZsModuleKind } from "../../../core/type-kind.js"
import { ZsBuilder } from "../../core/bases/builder.js"
import type { ZsParent } from "../../core/owners/owner.js"
import type {
    ZsDeclarationLike,
    ZsDeclarationProvider
} from "../../providers/declaration/declaration-provider.js"
import type { ZsWorld } from "../world.js"
import { ZsFile } from "./file.js"

export interface ZsFileAttrs<Decls extends ZsDeclarationLike> {
    declarations: ZsDeclarationProvider<ZsParent, Decls>
}

export type $FileName = `${string}.ts`
export class ZsFileBuilder<Decls extends ZsDeclarationLike> extends ZsBuilder<
    ZsFileAttrs<Decls>
> {
    describe(description: string) {
        return this._withExtras({ description })
    }
    Declare<Name extends $FileName>(name: Name, owner?: ZsWorld) {
        return new ZsFile<Name, Decls>({
            ...this._attrs,
            ...this._extras,
            zsType: ZsModuleKind.File,
            name,
            owner: this._requireDefaultOwner(owner)
        })
    }
}
