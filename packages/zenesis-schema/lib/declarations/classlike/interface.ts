import { ZsExportableTypeDef } from "../../core/types"
import { declarationIds } from "../../core/id-provider"
import { ZsDeclKind } from "../../core/declaration-kind"
import { ZsMonoType } from "../../core/mono-type"
import { getCombinedType } from "../../core/operators"
import { ZsTypeKind } from "../../core/type-kind"
import { ZsImplements } from "../../members/implements"
import { ZsIndexer } from "../../members/indexer"
import { ZsDeclProperty } from "../../members/property"
import { ZsDeclMethod } from "../../members/method"
import { ZsClassBody } from "./class-body"

export interface ZsInterfaceDef<Name extends string, Body extends ZsClassBody>
    extends ZsExportableTypeDef {
    name: Name
    type: ZsTypeKind.ZsInterface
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
            type: ZsTypeKind.ZsInterface,
            body
        })
        return result
    }
}
