import { ZsModuleKind } from "../kinds.js"
import { ZsOwnedStruct } from "../../core/owners/owned-nodes.js"
import type { ZsOwnedStructDef } from "../../core/bases/struct.js"
import type { ZsProducerContext } from "../../core/owners/owner.js"
import { DeclarationFactory } from "../declaration-provider/declaration-factory.js"
import type { ZsDeclarationBody } from "../declaration-provider/declaration-body.js"
import type { $Has_DeclarationShape } from "../../core/constraints.js"
import { ZsDeclarationProvider } from "../declaration-provider/declaration-provider.js"
import type { ZsWorld } from "../../world.js"
import { ZsFileBuilder, type $FileName, type ZsFileAttrs } from "./builder.js"

export type FileProducer<Decls extends $Has_DeclarationShape> = (
    this: DeclarationFactory
) => Iterable<Decls>

export interface ZsFileDef<
    Name extends $FileName = $FileName,
    Decls extends $Has_DeclarationShape = $Has_DeclarationShape
> extends ZsOwnedStructDef,
        ZsFileAttrs<Decls> {
    zsType: ZsModuleKind.File
    name: Name
    owner: ZsWorld
}

export class ZsFile<
    Name extends $FileName = $FileName,
    Decls extends $Has_DeclarationShape = $Has_DeclarationShape
> extends ZsOwnedStruct<ZsFileDef<Name, Decls>> {
    private _body: ZsDeclarationBody<Decls> | undefined

    get name() {
        return this.def.name
    }
    get body() {
        return (this._body ??= this.def.declarations.provide(this))
    }
    get proxy(): this & import("../../core/constraints.js").$DeclsShape<Decls> {
        return this.body.proxy(this)
    }

    static create<Decls extends $Has_DeclarationShape>(
        producer: FileProducer<Decls>,
        owner?: ZsWorld
    ) {
        const declarations = ZsDeclarationProvider.create(({ owner }: ZsProducerContext) => {
            return producer.call(new DeclarationFactory(owner))
        })
        return new ZsFileBuilder<Decls>({ declarations }, { owner })
    }
}
