import type { $Has_DeclarationShape } from "../../../core/bases/constraints.js"
import type { ZsOwned, ZsProducerContext } from "../../../core/owners/owner.js"
import { ZsStruct } from "../../../core/bases/struct/struct.js"
import { ZsDeclarationBody } from "./module-body.js"

export type DeclarationProducer<
    Parent extends ZsOwned,
    Decls extends $Has_DeclarationShape = $Has_DeclarationShape
> = (context: ZsProducerContext<Parent>) => Iterable<Decls>

export interface ZsDeclarationProviderDef<
    Parent extends ZsOwned,
    Decls extends $Has_DeclarationShape
> {
    produce: DeclarationProducer<Parent, Decls>
}

/** Executes a declaration producer independently for each parent. */
export class ZsDeclarationProvider<
    Parent extends ZsOwned = ZsOwned,
    Decls extends $Has_DeclarationShape = $Has_DeclarationShape
> extends ZsStruct<ZsDeclarationProviderDef<Parent, Decls>> {
    provide(parent: Parent): ZsDeclarationBody<Decls, Parent> {
        return new ZsDeclarationBody<Decls, Parent>({
            parent: parent,
            producer: this.def.produce
        })
    }

    static create<Parent extends ZsOwned, Decls extends $Has_DeclarationShape>(
        produce: DeclarationProducer<Parent, Decls>
    ) {
        return new ZsDeclarationProvider<Parent, Decls>({ produce })
    }

    add<Decls extends $Has_DeclarationShape>(
        produce: DeclarationProducer<Parent, Decls> | ZsDeclarationProvider<Parent, Decls>
    ) {
        const producer = produce instanceof ZsDeclarationProvider ? produce.def.produce : produce
        return new ZsDeclarationProvider<Parent, Decls>({ produce: producer })
    }
}
