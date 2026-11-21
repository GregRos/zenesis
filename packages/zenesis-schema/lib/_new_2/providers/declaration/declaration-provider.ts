import { ZsDeclKind } from "../../../core/declaration-kind.js"
import type { ZsOwner, ZsParent, ZsProducerContext } from "../../core/owners/owner.js"
import { ZsStruct } from "../../core/bases/struct.js"
import { ZsDeclarationBody } from "./declaration-body.js"

/**
 * Structural marker for anything a {@link ZsDeclarationProvider} can hold. Used in place
 * of a union of the concrete declaration classes.
 */
export interface ZsDeclarationLike {
    readonly def: {
        readonly zsType: ZsDeclKind
        readonly name: string
        readonly id: string
        readonly owner: ZsOwner
        exported?: boolean
    }
}

export type $DeclName<Decl extends ZsDeclarationLike> = Decl["def"]["name"]

export type $DeclsShape<Decls extends ZsDeclarationLike> = {
    [Decl in Decls as $DeclName<Decl> & string]: Decl
}

export type DeclarationProducer<
    Parent extends ZsParent,
    Decls extends ZsDeclarationLike = ZsDeclarationLike
> = (context: ZsProducerContext<Parent>) => Iterable<Decls>

export interface ZsDeclarationProviderDef<
    Parent extends ZsParent,
    Decls extends ZsDeclarationLike
> {
    produce: DeclarationProducer<Parent, Decls>
}

/**
 * Executes a declaration producer independently for each parent.
 */
export class ZsDeclarationProvider<
    Parent extends ZsParent = ZsParent,
    Decls extends ZsDeclarationLike = ZsDeclarationLike
> extends ZsStruct<ZsDeclarationProviderDef<Parent, Decls>> {
    provide(parent: Parent): ZsDeclarationBody<Decls, Parent> {
        return new ZsDeclarationBody<Decls, Parent>({
            parent: parent,
            producer: this.def.produce
        })
    }

    static create<Parent extends ZsParent, Decls extends ZsDeclarationLike>(
        produce: DeclarationProducer<Parent, Decls>
    ) {
        return new ZsDeclarationProvider<Parent, Decls>({ produce })
    }

    add<Decls extends ZsDeclarationLike>(
        produce:
            | DeclarationProducer<Parent, Decls>
            | ZsDeclarationProvider<Parent, Decls>
    ) {
        const producer =
            produce instanceof ZsDeclarationProvider
                ? produce.def.produce
                : produce
        return new ZsDeclarationProvider<Parent, Decls>({ produce: producer })
    }
}
