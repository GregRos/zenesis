import { ZsModuleKind } from "../../../core/type-kind.js"
import { ZsOwnedStruct } from "../../core/owners/owned-nodes.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct.js"
import type { ZsProducerContext } from "../../core/owners/owner.js"
import { DeclarationFactory } from "../../providers/declaration/declaration-factory.js"
import type { ZsDeclarationBody } from "../../providers/declaration/declaration-body.js"
import {
    ZsDeclarationProvider,
    type ZsDeclarationLike
} from "../../providers/declaration/declaration-provider.js"
import type { ZsWorld } from "../world.js"
import { ZsFileBuilder, type $FileName, type ZsFileAttrs } from "./builder.js"

export type FileProducer<Decls extends ZsDeclarationLike> = (
    this: DeclarationFactory
) => Iterable<Decls>

export interface ZsFileDef<
    Name extends $FileName = $FileName,
    Decls extends ZsDeclarationLike = ZsDeclarationLike
> extends ZsOwnedStructDef,
        ZsFileAttrs<Decls> {
    zsType: ZsModuleKind.File
    name: Name
    owner: ZsWorld
}

export class ZsFile<
    Name extends $FileName = $FileName,
    Decls extends ZsDeclarationLike = ZsDeclarationLike
> extends ZsOwnedStruct<ZsFileDef<Name, Decls>> {
    private _body: ZsDeclarationBody<Decls> | undefined

    get name() {
        return this.def.name
    }
    get body() {
        return (this._body ??= this.def.declarations.provide(this))
    }
    get proxy() {
        return this.body.proxy(this)
    }

    static create<Decls extends ZsDeclarationLike>(
        producer: FileProducer<Decls>,
        owner?: ZsWorld
    ) {
        const declarations = ZsDeclarationProvider.create(({ owner }: ZsProducerContext) => {
            return producer.call(new DeclarationFactory(owner))
        })
        return new ZsFileBuilder<Decls>({ declarations }, { owner })
    }
}
