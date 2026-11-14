import { ZsExportableTypeDef } from "../../core/types.js"
import { declarationIds } from "../../core/id-provider.js"
import { ZsDeclKind } from "../../core/declaration-kind.js"
import { ZsMonoType } from "../../core/mono-type.js"
import { getCombinedType } from "../../core/operators.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import { ZsImplements } from "../../members/implements.js"
import { ZsIndexer } from "../../members/indexer.js"
import { ZsDeclProperty } from "../../members/property.js"
import { ZsDeclMethod } from "../../members/method.js"
import { ZsClassBody } from "./class-body.js"

export interface ZsInterfaceDef<Name extends string, Body extends ZsClassBody>
    extends ZsExportableTypeDef {
    name: Name
    zsType: ZsTypeKind.ZsInterface
    body: Body
}
export type ZsClasslikeItem =
    | ZsImplements
    | ZsDeclProperty
    | ZsDeclMethod
    | ZsIndexer
export type ZsInterfaceItem = ZsClasslikeItem
export class ZsInterface<
    Name extends string = string,
    Body extends ZsClassBody<ZsInterfaceItem> = ZsClassBody<ZsInterfaceItem>
> extends ZsMonoType<
    getCombinedType<Body["shape"]>,
    ZsInterfaceDef<Name, Body>
> {
    readonly name = this.def.name
    readonly body = this.def.body
    get actsLike() {
        return this.def.body.schema as any
    }

    get shape(): Body["shape"] {
        return this.def.body.shape
    }

    static create<Name extends string, Memberable extends ZsClasslikeItem>(
        name: Name,
        body: ZsClassBody<Memberable>
    ) {
        const result = new ZsInterface({
            id: declarationIds.next(),
            name,
            zsType: ZsTypeKind.ZsInterface,
            body
        })
        return result
    }
}
