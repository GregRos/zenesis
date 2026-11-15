import type { $ZsExportableTypeDef } from "../../core/types.js"
import { declarationIds } from "../../core/id-provider.js"
import { ZsDeclKind } from "../../core/declaration-kind.js"
import { ZsMonoType } from "../../core/mono-type.js"
import { $CombinedObjectType } from "../../core/operators.js"
import { ZsTypeKind } from "../../core/type-kind.js"
import { ZsImplements } from "../../members/implements.js"
import { ZsIndexer } from "../../members/indexer.js"
import { ZsDeclProperty } from "../../members/property.js"
import { ZsDeclMethod } from "../../members/method.js"
import { ZsMemberBody } from "./class-body.js"
import type { ZsCall } from "../../members/call-signatures.js"
import type { ZsConstruct } from "../../members/construct-signature.js"

export interface ZsInterfaceDef<Name extends string, Body extends ZsMemberBody>
    extends $ZsExportableTypeDef {
    name: Name
    zsType: ZsTypeKind.ZsInterface
    body: Body
}
export type ZsClasslikeItem =
    | ZsImplements
    | ZsDeclProperty
    | ZsDeclMethod
    | ZsIndexer
export type ZsInterfaceItem = ZsClasslikeItem | ZsCall | ZsConstruct
export class ZsInterface<
    Name extends string = string,
    Body extends ZsMemberBody<ZsInterfaceItem> = ZsMemberBody<ZsInterfaceItem>
> extends ZsMonoType<
    $CombinedObjectType<Body["shape"]>,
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

    static create<Name extends string, Memberable extends ZsInterfaceItem>(
        name: Name,
        body: ZsMemberBody<Memberable>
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
